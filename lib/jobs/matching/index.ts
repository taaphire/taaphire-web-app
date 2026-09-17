import { PrismaClient } from '@prisma/client';
import { DiscoverJob } from './types';
import { checkAfricaEligibility } from './eligibility';
import { calculateDeterministicScore } from './scoring';

const prisma = new PrismaClient();

export async function getUnifiedDiscoverJobs(talentId: string, limit: number = 20): Promise<DiscoverJob[]> {
  const profile = await prisma.talentProfile.findUnique({
    where: { id: talentId },
  });

  if (!profile) throw new Error('Profile not found');

  // 1. Fetch Swiped Native Jobs
  const swipedNative = await prisma.swipe.findMany({
    where: { talentId, type: 'TALENT_SWIPE_JOB', roleBriefId: { not: null } },
    select: { roleBriefId: true }
  });
  const swipedNativeIds = swipedNative.map(s => s.roleBriefId).filter((id): id is string => id !== null);

  // 2. Fetch Swiped External Jobs
  const swipedExternal = await prisma.swipe.findMany({
    where: { talentId, type: 'TALENT_SWIPE_JOB', externalJobId: { not: null } },
    select: { externalJobId: true }
  });
  const swipedExternalIds = swipedExternal.map(s => s.externalJobId).filter((id): id is string => id !== null);

  // 3. Fetch Native Jobs
  const nativeJobs = await prisma.roleBrief.findMany({
    where: { status: 'PUBLISHED', id: { notIn: swipedNativeIds } },
    include: { employer: { select: { companyName: true, isVerified: true } } },
    take: 50
  });

  // 4. Fetch External Jobs
  const externalJobs = await prisma.externalJob.findMany({
    where: { 
      status: 'ACTIVE', 
      verificationStatus: 'VERIFIED',
      id: { notIn: swipedExternalIds } 
    },
    include: { source: { select: { isTrusted: true } } },
    take: 50
  });

  const candidateSkills = profile.skills || [];
  const candidateExperience = profile.experience;
  const candidateSeniority = profile.seniorityLevel;

  const scoredJobs: DiscoverJob[] = [];

  // 5. Process Native Jobs
  for (const job of nativeJobs) {
    const eligibility = checkAfricaEligibility(job.country, 'Remote', job.description, profile.country);
    if (!eligibility.eligible && eligibility.scope === 'NOT_ELIGIBLE') continue;

    const scoring = calculateDeterministicScore(
      candidateSkills, candidateExperience, candidateSeniority,
      job.skills, job.experienceLevel, null, // RoleBrief doesn't have seniorityLevel in schema, using null
      eligibility.confidence
    );

    if (scoring.score >= 65) {
      scoredJobs.push({
        id: job.id,
        sourceType: 'TAAPHIRE',
        roleBriefId: job.id,
        title: job.title,
        companyName: job.employer?.companyName || 'Confidential',
        description: job.description,
        country: job.country,
        location: job.country || 'Remote',
        remoteType: 'Remote',
        employmentType: job.employmentType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        currency: job.currency,
        skills: job.skills,
        experienceLevel: job.experienceLevel || undefined,
        postedAt: job.createdAt.toISOString(),
        isVerified: job.employer?.isVerified,
        matchScore: scoring.score,
        matchedSkills: scoring.matched,
        relatedSkills: scoring.related,
        missingSkills: scoring.missing,
        matchExplanation: `Strong match based on your experience with ${scoring.matched.slice(0, 3).join(', ')}.`,
        matchBreakdown: scoring.breakdown,
        africaEligibility: eligibility,
      });
    }
  }

  // 6. Process External Jobs
  for (const job of externalJobs) {
    const eligibility = checkAfricaEligibility(job.country, job.remoteType, job.description, profile.country);
    if (!eligibility.eligible && eligibility.scope === 'NOT_ELIGIBLE') continue;

    const scoring = calculateDeterministicScore(
      candidateSkills, candidateExperience, candidateSeniority,
      job.skills, job.experienceLevel, job.seniorityLevel,
      eligibility.confidence
    );

    if (scoring.score >= 65) {
      scoredJobs.push({
        id: job.id,
        sourceType: 'AI_SOURCED',
        externalJobId: job.id,
        title: job.title,
        companyName: job.companyName,
        description: job.description,
        companyWebsite: job.companyWebsite || undefined,
        country: job.country || undefined,
        location: job.location || 'Remote',
        remoteType: job.remoteType || undefined,
        employmentType: job.employmentType || undefined,
        salaryMin: job.salaryMin || undefined,
        salaryMax: job.salaryMax || undefined,
        currency: job.currency || undefined,
        skills: job.skills,
        experienceLevel: job.experienceLevel || undefined,
        seniorityLevel: job.seniorityLevel || undefined,
        postedAt: job.postedAt?.toISOString(),
        applicationUrl: job.applicationUrl || job.sourceUrl || undefined,
        sourceUrl: job.sourceUrl || undefined,
        isVerified: job.source?.isTrusted,
        verificationStatus: job.verificationStatus,
        verificationScore: job.verificationScore,
        matchScore: scoring.score,
        matchedSkills: scoring.matched,
        relatedSkills: scoring.related,
        missingSkills: scoring.missing,
        matchExplanation: `Strong match based on your experience with ${scoring.matched.slice(0, 3).join(', ')}.`,
        matchBreakdown: scoring.breakdown,
        africaEligibility: eligibility,
      });
    }
  }

  // 7. Rank and Return Top 'limit'
  return scoredJobs
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}