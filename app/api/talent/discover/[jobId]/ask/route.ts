import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const talentId = searchParams.get('talentId');

    if (!talentId) {
      return NextResponse.json({ error: 'Talent ID is required' }, { status: 400 });
    }

    // Get talent profile for matching
    const profile = await prisma.talentProfile.findUnique({
      where: { id: talentId },
      select: { skills: true, experience: true, country: true, availability: true }
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Get swiped job IDs
    const swipedNative = await prisma.swipe.findMany({
      where: { talentId, type: 'TALENT_SWIPE_JOB', roleBriefId: { not: null } },
      select: { roleBriefId: true },
    });
    const swipedNativeIds = swipedNative.map(s => s.roleBriefId).filter((id): id is string => id !== null);

    const swipedExternal = await prisma.swipe.findMany({
      where: { talentId, type: 'TALENT_SWIPE_JOB', externalJobId: { not: null } },
      select: { externalJobId: true },
    });
    const swipedExternalIds = swipedExternal.map(s => s.externalJobId).filter((id): id is string => id !== null);

    // Fetch Native Jobs
    const nativeJobs = await prisma.roleBrief.findMany({
      where: { status: 'PUBLISHED', id: { notIn: swipedNativeIds } },
      include: { employer: { select: { companyName: true, isVerified: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Fetch External Jobs
    // In the external jobs query, add validation:
const externalJobs = await prisma.externalJob.findMany({
  where: { 
    status: 'ACTIVE', 
    verificationStatus: 'VERIFIED',
    postedAt: {
      // Only get jobs posted after 2020 to filter out invalid dates
      gte: new Date('2020-01-01'),
      // And before now
      lte: new Date()
    },
    id: { notIn: swipedExternalIds } 
  },
  include: { source: { select: { isTrusted: true } } },
  orderBy: { postedAt: 'desc' },
  take: 150,
});

    // Format Native Jobs
    const formattedNative = nativeJobs.map(job => ({
      id: job.id,
      sourceType: 'TAAPHIRE' as const,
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
      matchScore: 85,
      matchedSkills: job.skills || [],
    }));

    // Format External Jobs
    const formattedExternal = externalJobs.map(job => ({
      id: job.id,
      sourceType: 'AI_SOURCED' as const,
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
      matchScore: 80,
      matchedSkills: job.skills || [],
    }));

    // Combine all jobs
    const allJobs = [...formattedNative, ...formattedExternal];

    return NextResponse.json({
      jobs: allJobs,
      hasMore: false,
    });
  } catch (error) {
    console.error('❌ Error fetching discover jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}