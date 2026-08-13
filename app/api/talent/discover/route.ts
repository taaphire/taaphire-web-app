// app/api/talent/discover/route.ts

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const talentId = searchParams.get('talentId');

    if (!talentId) {
      return NextResponse.json(
        { error: 'Talent ID is required' },
        { status: 400 }
      );
    }

    // ==========================================
    // 1. GET JOBS ALREADY SWIPED BY THIS TALENT
    // ==========================================

    const swipedJobs = await prisma.swipe.findMany({
      where: {
        talentId,
        type: 'TALENT_SWIPE_JOB',
        roleBriefId: {
          not: null,
        },
      },
      select: {
        roleBriefId: true,
      },
    });

    // Prisma allows roleBriefId to be null in the database.
    // Filter null values so notIn receives string[].
    const swipedJobIds: string[] = swipedJobs
      .map((swipe) => swipe.roleBriefId)
      .filter((id): id is string => id !== null);

    // ==========================================
    // 2. FETCH PUBLISHED JOBS NOT YET SWIPED
    // ==========================================

    const jobs = await prisma.roleBrief.findMany({
      where: {
        status: 'PUBLISHED',

        id: {
          notIn: swipedJobIds,
        },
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

    // ==========================================
    // 3. FORMAT JOBS FOR SWIPE CARD
    // ==========================================

    const formattedJobs = jobs.map((job) => ({
      id: job.id,

      type: 'job' as const,

      title: job.title,

      description: `${
        job.employer?.companyName || 'Confidential Company'
      } · ${job.country || 'Remote'}`,

      location: job.country || 'Remote',

      skills: job.skills || [],

      rate: `${job.currency} ${job.salaryMin}–${job.salaryMax}`,

      verified: job.employer?.isVerified || false,
    }));

    // ==========================================
    // 4. RETURN JOBS
    // ==========================================

    return NextResponse.json({
      jobs: formattedJobs,
    });
  } catch (error) {
    console.error(
      'Error fetching discover jobs:',
      error
    );

    return NextResponse.json(
      {
        error: 'Failed to fetch jobs',
      },
      {
        status: 500,
      }
    );
  }
}