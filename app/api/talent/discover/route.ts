import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to calculate personalized match score
function calculateMatchScore(job: any, profile: any) {
  const profileSkills = (profile.skills || []).map((s: string) => s.toLowerCase());
  const jobSkills = (job.skills || []).map((s: string) => s.toLowerCase());
  
  // Skills match (40%)
  const matchedSkillsLower = jobSkills.filter((skill: string) => 
    profileSkills.some((pSkill: string) => pSkill.includes(skill) || skill.includes(pSkill))
  );
  const skillScore = jobSkills.length > 0 
    ? Math.round((matchedSkillsLower.length / jobSkills.length) * 100) 
    : 0;
  
  // Experience match (25%)
  let experienceScore = 50;
  if (job.experienceLevel && profile.experience) {
    const expLevels = ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'EXPERT'];
    const jobExpIndex = expLevels.indexOf(job.experienceLevel.toUpperCase());
    const profileExpIndex = expLevels.indexOf(profile.experience.toUpperCase());
    if (jobExpIndex >= 0 && profileExpIndex >= 0) {
      const diff = Math.abs(jobExpIndex - profileExpIndex);
      experienceScore = Math.max(0, 100 - (diff * 25));
    }
  }
  
  // Location match (20%)
  let locationScore = 50;
  if (job.remoteType === 'Remote' || (job.location && job.location.toLowerCase().includes('remote'))) {
    locationScore = 100;
  } else if (job.country && profile.country) {
    locationScore = job.country.toLowerCase() === profile.country.toLowerCase() ? 100 : 0;
  }
  
  // Role type match (15%)
  let roleTypeScore = 50;
  if (job.employmentType && profile.availability) {
    const isFullTime = job.employmentType === 'FULL_TIME';
    const isPartTime = job.employmentType === 'PART_TIME';
    const prefersFullTime = profile.availability === 'FULL_TIME';
    const prefersPartTime = profile.availability === 'PART_TIME';
    
    if ((isFullTime && prefersFullTime) || (isPartTime && prefersPartTime)) {
      roleTypeScore = 100;
    } else if ((isFullTime && prefersPartTime) || (isPartTime && prefersFullTime)) {
      roleTypeScore = 25;
    }
  }
  
  // Weighted average
  const overallScore = Math.round(
    (skillScore * 0.40) +
    (experienceScore * 0.25) +
    (locationScore * 0.20) +
    (roleTypeScore * 0.15)
  );
  
  // Map back to original case for display
  const matchedSkills = matchedSkillsLower.map((s: string) => {
    const original = job.skills.find((js: string) => js.toLowerCase() === s);
    return original || s;
  });

  return {
    overallScore,
    breakdown: {
      skills: skillScore,
      experience: experienceScore,
      location: locationScore,
      roleType: roleTypeScore
    },
    matchedSkills
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const talentId = searchParams.get('talentId');

    if (!talentId) {
      return NextResponse.json({ error: 'Talent ID is required' }, { status: 400 });
    }

    // 0. Fetch Talent Profile for personalized scoring
    const profile = await prisma.talentProfile.findUnique({
      where: { id: talentId },
      select: {
        skills: true,
        experience: true,
        country: true,
        availability: true,
      }
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // 1. Get swiped IDs to exclude them
    const swipedNative = await prisma.swipe.findMany({
      where: { talentId, type: 'TALENT_SWIPE_JOB', roleBriefId: { not: null } },
      select: { roleBriefId: true },
    });
    const swipedNativeIds = swipedNative.map((s: any) => s.roleBriefId).filter((id: string | null) => id !== null);

    const swipedExternal = await prisma.swipe.findMany({
      where: { talentId, type: 'TALENT_SWIPE_JOB', externalJobId: { not: null } },
      select: { externalJobId: true },
    });
    const swipedExternalIds = swipedExternal.map((s: any) => s.externalJobId).filter((id: string | null) => id !== null);

    // 2. Fetch Native Jobs
    const nativeJobs = await prisma.roleBrief.findMany({
      where: { status: 'PUBLISHED', id: { notIn: swipedNativeIds } },
      include: { employer: { select: { companyName: true, isVerified: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // 3. Fetch External Jobs (AI Sourced) - Increased limit for pagination/filtering
    const externalJobs = await prisma.externalJob.findMany({
      where: { 
        status: 'ACTIVE', 
        verificationStatus: 'VERIFIED',
        id: { notIn: swipedExternalIds } 
      },
      include: { source: { select: { isTrusted: true } } },
      orderBy: { postedAt: 'desc' },
      take: 150, 
    });

    console.log(`🔍 DEBUG: Found ${nativeJobs.length} native and ${externalJobs.length} external jobs.`);

    // 4. Format and Score Native Jobs
    const formattedNative = nativeJobs.map((job: any) => {
      const matchData = calculateMatchScore(job, profile);
      return {
        id: job.id,
        sourceType: 'TAAPHIRE' as const,
        type: 'job' as const,
        title: job.title,
        companyName: job.employer?.companyName || 'Confidential',
        description: job.description,
        country: job.country || 'Remote',
        location: job.country || 'Remote',
        employmentType: job.employmentType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        currency: job.currency,
        skills: job.skills || [],
        matchScore: matchData.overallScore,
        matchBreakdown: matchData.breakdown,
        matchedSkills: matchData.matchedSkills,
        relatedSkills: [],
        missingSkills: [],
      };
    });

    // 5. Format and Score External Jobs
    const formattedExternal = externalJobs.map((job: any) => {
      const matchData = calculateMatchScore(job, profile);
      return {
        id: job.id,
        sourceType: 'AI_SOURCED' as const,
        type: 'job' as const,
        title: job.title,
        companyName: job.companyName,
        description: job.description,
        country: job.country || 'Remote',
        location: job.location || 'Remote',
        remoteType: job.remoteType,
        employmentType: job.employmentType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        currency: job.currency,
        skills: job.skills || [],
        applicationUrl: job.applicationUrl,
        sourceUrl: job.sourceUrl,
        isVerified: job.source?.isTrusted,
        matchScore: matchData.overallScore,
        matchBreakdown: matchData.breakdown,
        matchedSkills: matchData.matchedSkills,
        relatedSkills: [],
        missingSkills: [],
      };
    });

    // 6. Combine, sort by match score (descending), and return
    const allJobs = [...formattedNative, ...formattedExternal].sort((a: any, b: any) => b.matchScore - a.matchScore);

    return NextResponse.json({
      jobs: allJobs,
      hasMore: false,
    });
  } catch (error) {
    console.error('❌ Error fetching discover jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}