import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { matchId, employerId } = body;

    if (!matchId || !employerId) {
      return NextResponse.json({ error: 'Match ID and Employer ID are required' }, { status: 400 });
    }

    // ✅ Check if conversation already exists
    const existingConversation = await prisma.conversation.findFirst({
      where: { matchId },
      include: {
        match: {
          include: {
            roleBrief: {
              select: {
                id: true,
                title: true,
              },
            },
            talent: {
              select: {
                id: true,
                fullName: true,
                profilePhoto: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    // If conversation exists, return it
    if (existingConversation) {
      return NextResponse.json({ conversation: existingConversation });
    }

    // Get match details
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        talent: true,
        roleBrief: true,
      },
    });

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    }

    // Verify the employer is part of this match
    if (match.employerId !== employerId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Create conversation
    const conversation = await prisma.conversation.create({
      data: {
        matchId,
        talentId: match.talentId,
        employerId,
      },
      include: {
        match: {
          include: {
            roleBrief: {
              select: {
                id: true,
                title: true,
              },
            },
            talent: {
              select: {
                id: true,
                fullName: true,
                profilePhoto: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return NextResponse.json({ conversation });
  } catch (error) {
    console.error('Error creating conversation from match:', error);
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
  }
}