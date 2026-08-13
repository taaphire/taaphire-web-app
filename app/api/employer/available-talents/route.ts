import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const employerId = searchParams.get('employerId');
    const roleBriefId = searchParams.get('roleBriefId');

    if (!employerId || !roleBriefId) {
      return NextResponse.json({ error: 'Employer ID and RoleBrief ID required' }, { status: 400 });
    }

    // Get all talent IDs the employer has already swiped on for this role
    const swipedTalents = await prisma.swipe.findMany({
      where: {
        employerId: employerId,
        roleBriefId: roleBriefId,
        type: 'EMPLOYER_SWIPE_TALENT',
      },
      select: {
        swipedId: true,
      },
    });

    const swipedTalentIds = swipedTalents.map(s => s.swipedId);

    // Get talents who swiped right on this job (interested)
    const interestedTalents = await prisma.swipe.findMany({
      where: {
        type: 'TALENT_SWIPE_JOB',
        action: { in: ['RIGHT', 'UP'] },
        roleBriefId: roleBriefId,
      },
      select: {
        talentId: true,
      },
    });

    const interestedTalentIds = interestedTalents.map(t => t.talentId);

    // Fetch available talents (not yet swiped by employer)
    const availableTalents = await prisma.talentProfile.findMany({
      where: {
        id: {
          notIn: swipedTalentIds,
        },
        isVerified: true,
      },
      include: {
        projects: true,
      },
      orderBy: {
        trustScore: 'desc',
      },
      take: 20,
    });

    // Sort: interested talents first, then by trust score
    const formattedTalents = availableTalents
      .map((talent) => {
        const isInterested = interestedTalentIds.includes(talent.id);
        return {
          id: talent.id,
          type: 'talent' as const,
          fullName: talent.fullName,
          headline: talent.bio?.split('\n')[0] || `${talent.skills?.slice(0, 3).join(' · ') || 'Professional'}`,
          skills: talent.skills || [],
          hourlyRate: talent.hourlyRate,
          availability: talent.availability,
          trustScore: talent.trustScore || 0,
          isVerified: talent.isVerified,
          profilePhoto: talent.profilePhoto,
          projectsCount: talent.projects?.length || 0,
          isInterested: isInterested,
          fullBio: talent.bio,
        };
      })
      .sort((a, b) => {
        if (a.isInterested && !b.isInterested) return -1;
        if (!a.isInterested && b.isInterested) return 1;
        return b.trustScore - a.trustScore;
      });

    return NextResponse.json({ talents: formattedTalents });
  } catch (error) {
    console.error('Error fetching available talents:', error);
    return NextResponse.json({ error: 'Failed to fetch available talents' }, { status: 500 });
  }
}