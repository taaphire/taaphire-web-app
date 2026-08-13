import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const talentId = searchParams.get('talentId');

    if (!talentId) {
      return NextResponse.json({ error: 'Talent ID required' }, { status: 400 });
    }

    // Get all job IDs the talent has already swiped on
    const swipedJobs = await prisma.swipe.findMany({
      where: {
        talentId: talentId,
        type: 'TALENT_SWIPE_JOB',
      },
      select: {
        roleBriefId: true,
      },
    });

    // ✅ Filter out null values to satisfy Prisma's strict string[] requirement
    const swipedJobIds = swipedJobs
      .map(s => s.roleBriefId)
      .filter((id): id is string => id !== null);

    // Fetch jobs that haven't been swiped yet
    const availableJobs = await prisma.roleBrief.findMany({
      where: {
        status: 'PUBLISHED',
        // ✅ Only apply notIn if there are actually swiped jobs to exclude
        ...(swipedJobIds.length > 0 && {
          id: {
            notIn: swipedJobIds,
          },
        }),
      },
      include: {
        employer: {
          select: {
            companyName: true,
            isVerified: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 20,
    });

    // Format for swipe cards
    const formattedJobs = availableJobs.map((job) => ({
      id: job.id,
      type: 'job' as const,
      title: job.title,
      description: `${job.employer?.companyName || 'Confidential Company'} · ${job.country || 'Remote'}`,
      location: job.country || 'Remote',
      skills: job.skills || [],
      rate: `${job.currency} ${job.salaryMin}–${job.salaryMax}`,
      budget: `${job.currency} ${job.salaryMin}–${job.salaryMax}`,
      verified: job.employer?.isVerified || false,
      employmentType: job.employmentType,
      fullDescription: job.description,
    }));

    return NextResponse.json({ jobs: formattedJobs });
  } catch (error) {
    console.error('Error fetching available jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch available jobs' }, { status: 500 });
  }
}