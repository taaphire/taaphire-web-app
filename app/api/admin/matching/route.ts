import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const jobs = await prisma.roleBrief.findMany({
      where: {
        status: "PUBLISHED",
      },
      include: {
        employer: true,
        _count: {
          select: {
            jobApplications: true,
          },
        },
        jobApplications: {
          include: {
            talent: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}