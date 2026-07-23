import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const talent = await prisma.talentProfile.findUnique({
      where: { email }
    });

    if (!talent) {
      return NextResponse.json({ error: 'Talent not found' }, { status: 404 });
    }

    const invitations = await prisma.jobApplication.findMany({
      where: { talentId: talent.id },
      include: {
        roleBrief: true,
        employer: true
      },
      orderBy: { invitedAt: 'desc' }
    });

    return NextResponse.json({ invitations });
  } catch (error) {
    console.error('Error fetching invitations:', error);
    return NextResponse.json({ error: 'Failed to fetch invitations' }, { status: 500 });
  }
}