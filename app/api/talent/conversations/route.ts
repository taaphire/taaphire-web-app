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

    const conversations = await prisma.conversation.findMany({
      where: { talentId },
      include: {
        match: {
          include: {
            roleBrief: {
              select: {
                id: true,
                title: true,
              },
            },
            employer: {
              select: {
                id: true,
                companyName: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
  }
}