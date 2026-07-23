import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let userId = searchParams.get('userId');

    // MVP Testing Fallback: If no userId is provided, fetch the most recent employer
    if (!userId) {
      const firstEmployer = await prisma.employer.findFirst({
        orderBy: { createdAt: 'desc' }
      });
      if (firstEmployer) {
        userId = firstEmployer.userId;
      }
    }

    if (!userId) {
      // Return empty state if no employer exists yet
      return NextResponse.json({ 
        employer: null, 
        roleBriefs: [], 
        contracts: [] 
      });
    }

    const employer = await prisma.employer.findUnique({
      where: { userId },
      include: {
        roleBriefs: {
          orderBy: { createdAt: 'desc' },
        },
        contracts: {
          include: {
            talent: true,
            roleBrief: true,
          },
        },
      },
    });

    return NextResponse.json({
      employer: employer || null,
      roleBriefs: employer?.roleBriefs || [],
      contracts: employer?.contracts || [],
    });
  } catch (error) {
    console.error('Dashboard fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard' }, { status: 500 });
  }
}