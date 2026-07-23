import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // For MVP: Get all worksheets (in production, filter by employer)
    const worksheets = await prisma.worksheet.findMany({
      where: {
        status: { in: ['SUBMITTED', 'UNDER_REVIEW'] }
      },
      include: {
        application: {
          include: {
            talent: true,
            roleBrief: true,
            employer: true
          }
        }
      },
      orderBy: { submittedAt: 'desc' }
    });

    return NextResponse.json({ worksheets });
  } catch (error) {
    console.error('Error fetching worksheets:', error);
    return NextResponse.json({ error: 'Failed to fetch worksheets' }, { status: 500 });
  }
}