import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ applicationId: string }> }
) {
  try {
    const { applicationId } = await params;

    const application = await prisma.jobApplication.update({
      where: { id: applicationId },
      data: {
        status: 'APPLIED',
        respondedAt: new Date()
      }
    });

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error('Error accepting job:', error);
    return NextResponse.json({ error: 'Failed to accept job' }, { status: 500 });
  }
}