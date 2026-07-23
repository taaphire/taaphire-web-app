import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: { jobId: string } }
) {
  try {
    const { jobId } = params;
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

    // Update application status to HIRED
    const application = await prisma.jobApplication.findFirst({
      where: {
        roleBriefId: jobId,
        talentId
      }
    });

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    await prisma.jobApplication.update({
      where: { id: application.id },
      data: {
        status: 'HIRED',
        hiredAt: new Date()
      }
    });

    // Create contract
    const contract = await prisma.employerContract.create({
      data: {
        roleBriefId: jobId,
        talentId,
        employerId: job.employerId,
        status: 'ACTIVE',
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        grossSalary,
        currency: job.currency,
        employmentType: job.employmentType
      }
    });

    // Link contract to application
    await prisma.jobApplication.update({
      where: { id: application.id },
      data: {
        contractId: contract.id
      }
    });

    // Update role brief status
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