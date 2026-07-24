import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;
    const { talentId, startDate, endDate, grossSalary } = await request.json();

    if (!talentId || !startDate || !grossSalary) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const job = await prisma.roleBrief.findUnique({
      where: { id: jobId },
      include: { employer: true }
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const application = await prisma.jobApplication.findFirst({
      where: { roleBriefId: jobId, talentId }
    });

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    // 1. Create the contract and link it to the application using applicationId
    const contract = await prisma.employerContract.create({
      data: {
        roleBriefId: jobId,
        talentId,
        employerId: job.employerId,
        applicationId: application.id, // <-- Correctly links the contract to the application
        status: 'ACTIVE',
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        grossSalary,
        currency: job.currency,
        employmentType: job.employmentType
      }
    });

    // 2. Update the application status to HIRED
    await prisma.jobApplication.update({
      where: { id: application.id },
      data: { 
        status: 'HIRED', 
        hiredAt: new Date() 
      }
    });

    // 3. Update the role brief status to FILLED
    await prisma.roleBrief.update({
      where: { id: jobId },
      data: { 
        status: 'FILLED', 
        selectedTalentId: talentId 
      }
    });

    return NextResponse.json({ success: true, contract });
  } catch (error) {
    console.error('Error hiring talent:', error);
    return NextResponse.json({ error: 'Failed to hire talent' }, { status: 500 });
  }
}