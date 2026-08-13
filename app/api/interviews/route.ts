import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { matchId, employerId, talentId, roleBriefId, date, time, timezone, duration, type, meetingLink, notes } = body;

    const interview = await prisma.interview.create({
      data: {
        matchId,
        scheduledBy: employerId,
        scheduledWith: talentId,
        roleBriefId,
        date: new Date(date),
        time,
        timezone,
        duration: parseInt(duration),
        type,
        meetingLink,
        notes,
        status: 'SCHEDULED',
      },
      include: {
        roleBrief: true,
        match: { include: { talent: true, employer: true } },
      },
    });

    await prisma.match.update({
      where: { id: matchId },
      data: { status: 'INTERVIEWING' },
    });

    await prisma.notification.create({
      data: {
        userId: talentId,
        type: 'INTERVIEW_INVITE',
        title: 'Interview Invitation',
        message: `You have been invited for an interview for ${interview.roleBrief.title}`,
        metadata: { interviewId: interview.id },
      },
    });

    return NextResponse.json({ interview });
  } catch (error) {
    console.error('Error creating interview:', error);
    return NextResponse.json({ error: 'Failed to schedule interview' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType');

    if (!userId || !userType) {
      return NextResponse.json({ error: 'User ID and type required' }, { status: 400 });
    }

    const whereClause = userType === 'talent' 
      ? { scheduledWith: userId }
      : { scheduledBy: userId };

    const interviews = await prisma.interview.findMany({
      where: whereClause,
      include: {
        roleBrief: true,
        match: {
          include: {
            talent: {
              select: { id: true, fullName: true, profilePhoto: true },
            },
            employer: {
              select: { id: true, companyName: true },
            },
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    return NextResponse.json({ interviews });
  } catch (error) {
    console.error('Error fetching interviews:', error);
    return NextResponse.json({ error: 'Failed to fetch interviews' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status, notes } = body;

    const interview = await prisma.interview.update({
      where: { id },
      data: { 
        status,
        ...(notes && { notes }),
      },
      include: {
        match: { include: { talent: true, roleBrief: true } }
      }
    });

    if (['CONFIRMED', 'CANCELLED', 'RESCHEDULED'].includes(status)) {
      await prisma.notification.create({
        data: {
          userId: interview.match.talent.id,
          type: status === 'CANCELLED' ? 'INTERVIEW_RESCHEDULED' : 'INTERVIEW_REMINDER',
          title: `Interview ${status.toLowerCase().replace('_', ' ')}`,
          message: `Your interview for ${interview.match.roleBrief.title} has been ${status.toLowerCase().replace('_', ' ')}.`,
          metadata: { interviewId: interview.id },
        },
      });
    }

    return NextResponse.json({ interview });
  } catch (error) {
    console.error('Error updating interview:', error);
    return NextResponse.json({ error: 'Failed to update interview' }, { status: 500 });
  }
}