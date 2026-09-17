import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { fetchRemotiveJobs } from './sources/remotive';
import { fetchWWRJobs } from './sources/weworkremotely';
import { fetchRemoteOKJobs } from './sources/remoteok';
import { checkAfricaEligibility } from '../matching/eligibility';
import { extractSkills } from './extractSkills';

const prisma = new PrismaClient();

// Helper function to parse and validate dates, preventing 1970 epoch dates
function parsePostedDate(dateValue: any): Date {
  if (!dateValue) return new Date(); // Default to now if missing
  
  // RemoteOK returns Unix timestamp (seconds)
  if (typeof dateValue === 'number' || (typeof dateValue === 'string' && /^\d+$/.test(dateValue))) {
    const timestamp = typeof dateValue === 'string' ? parseInt(dateValue, 10) : dateValue;
    const date = new Date(timestamp * 1000);
    // Validate it's a reasonable date (not epoch, not in future)
    if (date.getFullYear() > 2020 && date.getTime() < Date.now()) {
      return date;
    }
  }
  
  // Try parsing as ISO string or standard date string
  if (typeof dateValue === 'string') {
    const date = new Date(dateValue);
    if (!isNaN(date.getTime()) && date.getFullYear() > 2020 && date.getTime() < Date.now()) {
      return date;
    }
  }
  
  // Fallback: use current time minus random hours (for missing/invalid dates)
  console.warn('⚠️ Invalid date, using fallback');
  return new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Random time in last 7 days
}

// Unified normalizer that handles Remotive, WeWorkRemotely, and RemoteOK
function normalizeJob(
  rawJob: any,
  source: any
): {
  externalId: string;
  sourceId: string;
  sourceUrl: string;
  applicationUrl: string;
  title: string;
  companyName: string;
  companyWebsite?: string;
  companyLogo?: string;
  description: string;
  country: string;
  location: string;
  remoteType: string;
  employmentType: ReturnType<typeof mapJobType>;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  skills: string[];
  postedAt: Date;
  contentHash: string;
  metadata: {
    originalCategory?: string;
    originalSalary?: string;
    sourceName: string;
  };
} {
  let salaryMin: number | undefined;
  let salaryMax: number | undefined;
  const currency = 'USD';

  if (rawJob.salary) {
    const match = rawJob.salary.match(
      /\$?(\d+(?:,\d+)?)\s*-\s*\$?(\d+(?:,\d+)?)/
    );

    if (match) {
      salaryMin = parseInt(match[1].replace(/,/g, ''), 10);
      salaryMax = parseInt(match[2].replace(/,/g, ''), 10);
    }
  }

  const companyName =
    rawJob.company_name ||
    rawJob.company ||
    'Unknown';

  const normalizedDesc = (rawJob.description || '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .substring(0, 500);

  const contentHash = crypto
    .createHash('md5')
    .update(`${rawJob.title}-${companyName}-${normalizedDesc}`)
    .digest('hex');

  // Prevent URL duplication
  const rawUrl = rawJob.url || '';

  const formattedUrl = rawUrl.startsWith('http')
    ? rawUrl
    : `https://remoteok.com${rawUrl}`;

  return {
    externalId: rawJob.id.toString(),
    sourceId: source.id,
    sourceUrl: formattedUrl,
    applicationUrl: formattedUrl,
    title: rawJob.title,
    companyName,
    companyWebsite: rawJob.company_url || undefined,
    companyLogo: rawJob.company_logo || undefined,
    description: rawJob.description || '',
    country: 'Remote',
    location: rawJob.location || 'Remote',
    remoteType: 'Remote',
    employmentType: mapJobType(
      rawJob.job_type ||
      rawJob.type ||
      'Full-time'
    ),
    salaryMin,
    salaryMax,
    currency,

    // Explicitly typed as string[]
    skills: [],

    postedAt: parsePostedDate(
      rawJob.publication_date ||
      rawJob.created_at ||
      rawJob.date
    ),

    contentHash,

    metadata: {
      originalCategory: rawJob.category,
      originalSalary: rawJob.salary,
      sourceName: source.name,
    },
  };
}

function mapJobType(type: string) {
  const lower = (type || '').toLowerCase();
  if (lower.includes('full')) return 'FULL_TIME';
  if (lower.includes('part')) return 'PART_TIME';
  if (lower.includes('contract')) return 'CONTRACT';
  return 'FULL_TIME';
}

export async function ingestExternalJobs() {
  console.log('🚀 Starting multi-source external job ingestion...');

  const sourceConfigs = [
    { name: 'Remotive', baseUrl: 'https://remotive.com', sourceType: 'JOB_BOARD' as const },
    { name: 'RemoteOK', baseUrl: 'https://remoteok.com', sourceType: 'JOB_BOARD' as const },
  ];

  const sourceRecords: Record<string, any> = {};

  for (const config of sourceConfigs) {
    let source = await prisma.jobSource.findFirst({ where: { name: config.name } });
    if (!source) {
      source = await prisma.jobSource.create({
        data: {
          name: config.name,
          baseUrl: config.baseUrl,
          sourceType: config.sourceType,
          isTrusted: true,
          isActive: true,
        },
      });
      console.log(`✅ Created/Verified ${config.name} source`);
    }
    sourceRecords[config.name] = source;
  }

  // Fetch from ALL sources concurrently with error isolation
  const results = await Promise.allSettled([
    fetchRemotiveJobs(),
    fetchWWRJobs(), 
    fetchRemoteOKJobs(),
  ]);

  const remotiveJobs = results[0].status === 'fulfilled' ? results[0].value : [];
  const wwrJobs = results[1].status === 'fulfilled' ? results[1].value : [];
  const remoteOkJobs = results[2].status === 'fulfilled' ? results[2].value : [];

  console.log(`📥 Fetched ${remotiveJobs.length} jobs from Remotive`);
  console.log(`📥 Fetched ${wwrJobs.length} jobs from WeWorkRemotely`);
  console.log(`📥 Fetched ${remoteOkJobs.length} jobs from RemoteOK`);

  // Combine and tag with source name for the normalizer
  const allRawJobs = [
    ...remotiveJobs.map((j: any) => ({ ...j, _sourceName: 'Remotive' })),
    ...wwrJobs.map((j: any) => ({ ...j, _sourceName: 'WeWorkRemotely' })),
    ...remoteOkJobs.map((j: any) => ({ 
      id: j.id || `remoteok_${j.position}_${Date.now()}`,
      title: j.position,
      company_name: j.company,
      description: j.description,
      url: j.url, // normalizeJob will handle the http check
      company_url: j.url,
      created_at: parsePostedDate(j.date).toISOString(),
      location: j.location || 'Remote',
      job_type: 'Full-time',
      _sourceName: 'RemoteOK'
    })),
  ];

  console.log(`📦 Total jobs to process: ${allRawJobs.length}`);

  // Limit to ~150 jobs total for V1 to keep it manageable and fast
  const jobsToProcess = allRawJobs.slice(0, 150);
  console.log(`🎯 Processing first ${jobsToProcess.length} jobs (limit: 150)`);

  let created = 0;
  let skipped = 0;
  let ineligible = 0;
  let errors = 0;

  for (const rawJob of jobsToProcess) {
    try {
      const sourceName = rawJob._sourceName;
      const source = sourceRecords[sourceName];

      if (!source) {
        console.warn(`⚠️ Source not found for ${sourceName}, skipping job.`);
        continue;
      }

      const existing = await prisma.externalJob.findFirst({
        where: {
          sourceId: source.id,
          externalId: rawJob.id.toString(),
        },
      });

      if (existing) {
        await prisma.externalJob.update({
          where: { id: existing.id },
          data: { lastSeenAt: new Date(), status: 'ACTIVE' },
        });
        skipped++;
        continue;
      }

      const normalized = normalizeJob(rawJob, source);

      // Extract skills
      const skills = await extractSkills(
        rawJob.description || '',
        rawJob.title,
        false // Set to true to use AI (costs tokens)
      );
      normalized.skills = skills;

      // Check Africa Eligibility
      const eligibility = checkAfricaEligibility(
        normalized.location,
        normalized.remoteType,
        normalized.description,
        null
      );

      if (!eligibility.eligible && eligibility.scope === 'NOT_ELIGIBLE') {
        ineligible++;
        continue;
      }

      await prisma.externalJob.create({
        data: {
          ...normalized,
          status: 'ACTIVE',
          verificationStatus: 'VERIFIED',
          verificationScore: 80,
          lastSeenAt: new Date(),
        },
      });
      created++;
    } catch (error) {
      errors++;
      console.error(`❌ Failed to process job ${rawJob.id}:`, error);
    }
  }

  console.log(`🎉 Ingestion complete! Created: ${created}, Skipped: ${skipped}, Ineligible: ${ineligible}, Errors: ${errors}`);
  
  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
  
  const activeSourceIds = Object.values(sourceRecords).map((s: any) => s.id);
  
  const deactivated = await prisma.externalJob.updateMany({
    where: {
      sourceId: { in: activeSourceIds },
      lastSeenAt: { lt: sixtyDaysAgo },
      status: 'ACTIVE',
    },
    data: { status: 'EXPIRED' },
  });
  
  console.log(`🧹 Deactivated ${deactivated.count} stale jobs.`);
}

if (require.main === module) {
  ingestExternalJobs().finally(() => prisma.$disconnect());
}