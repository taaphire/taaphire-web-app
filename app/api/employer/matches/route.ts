import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const employerId = searchParams.get('employerId');

    if (!employerId) {
      return NextResponse.json({ error: 'Employer ID is required' }, { status: 400 });
    }

    const matches = await prisma.match.findMany({
      where: {
        employerId,
      },
      include: {
        talent: true,
        roleBrief: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ matches });
  } catch (error) {
    console.error('Error fetching employer matches:', error);
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 });
  }
}