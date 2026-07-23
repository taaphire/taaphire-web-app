import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: { jobId: string } }
) {
  try {
    const { jobId } = params;
    const { talentId } = await request.json();

    if (!talentId) {
      return NextResponse.json({ error: 'Talent ID required' }, { status: 400 });
    }

    const job = await prisma.roleBrief.findUnique({
      where: { id: jobId },
      include: { employer: true }
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Check if application already exists
    const existingApplication = await prisma.jobApplication.findFirst({
      where: {
        roleBriefId: jobId,
        talentId
      }
    });

    if (existingApplication) {
      return NextResponse.json({ error: 'Application already exists' }, { status: 400 });
    }

    // Create application
    const application = await prisma.jobApplication.create({
      data: {
        roleBriefId: jobId,
        talentId,
        employerId: job.employerId,
        status: 'INVITED'
      }
    });

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error('Error inviting talent:', error);
    return NextResponse.json({ error: 'Failed to invite talent' }, { status: 500 });
  }
}