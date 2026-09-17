import { RemotiveJob } from './sources/remotive';
import crypto from 'crypto';

export function normalizeRemotiveJob(job: RemotiveJob, sourceId: string) {
  // Basic salary extraction (V1)
  let salaryMin: number | undefined;
  let salaryMax: number | undefined;
  let currency = 'USD';
  
  if (job.salary) {
    const match = job.salary.match(/\$?(\d+(?:,\d+)?)\s*-\s*\$?(\d+(?:,\d+)?)/);
    if (match) {
      salaryMin = parseInt(match[1].replace(/,/g, ''), 10);
      salaryMax = parseInt(match[2].replace(/,/g, ''), 10);
    }
  }

  // Basic skill extraction (V1)
  const skills = extractSkills(job.description);

  // Create a normalized hash for deduplication
  const normalizedDesc = job.description.replace(/\s+/g, ' ').toLowerCase().substring(0, 500);
  const contentHash = crypto.createHash('md5').update(`${job.title}-${job.company_name}-${normalizedDesc}`).digest('hex');

  return {
    externalId: job.id.toString(),
    sourceId,
    sourceUrl: job.url,
    applicationUrl: job.url,
    title: job.title,
    companyName: job.company_name,
    companyWebsite: job.company_url || undefined,
    companyLogo: job.company_logo || undefined,
    description: job.description,
    country: 'Remote',
    location: job.location,
    remoteType: 'Remote',
    employmentType: mapJobType(job.job_type),
    salaryMin,
    salaryMax,
    currency,
    skills,
    postedAt: new Date(job.publication_date),
    contentHash,
    metadata: { originalCategory: job.category, originalSalary: job.salary },
  };
}

function mapJobType(type: string) {
  const lower = type.toLowerCase();
  if (lower.includes('full')) return 'FULL_TIME';
  if (lower.includes('part')) return 'PART_TIME';
  if (lower.includes('contract')) return 'CONTRACT';
  return 'FULL_TIME';
}

function extractSkills(description: string): string[] {
  const commonSkills = ['python', 'javascript', 'react', 'node', 'aws', 'sql', 'typescript', 'java', 'go', 'rust', 'figma', 'docker', 'kubernetes', 'machine learning', 'ai'];
  const lowerDesc = description.toLowerCase();
  return commonSkills.filter(skill => lowerDesc.includes(skill));
}