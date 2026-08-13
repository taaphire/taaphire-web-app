import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { jobId, talentId, employerId, startDate, grossSalary, currency, employmentType } = body;

    // Get job details
    const job = await prisma.roleBrief.findUnique({
      where: { id: jobId },
      include: { employer: true }
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Get or create match
    let match = await prisma.match.findFirst({
      where: {
        talentId,
        employerId,
        roleBriefId: jobId,
      },
    });

    if (!match) {
      match = await prisma.match.create({
        data: {
          talentId,
          employerId,
          roleBriefId: jobId,
          status: 'HIRED',
        },
      });
    }

    // Update application status
    const application = await prisma.jobApplication.findFirst({
      where: {
        roleBriefId: jobId,
        talentId,
      },
    });

    if (application) {
      await prisma.jobApplication.update({
        where: { id: application.id },
        data: {
          status: 'HIRED',
          hiredAt: new Date(),
        },
      });
    }

    // Create contract
    const contract = await prisma.employerContract.create({
      data: {
        roleBriefId: jobId,
        talentId,
        employerId,
        status: 'ACTIVE',
        startDate: new Date(startDate),
        grossSalary: parseFloat(grossSalary) || 0,
        currency: currency || 'USD',
        employmentType: employmentType || 'FULL_TIME',
      },
    });

    // Update application with contract ID
    if (application) {
            await prisma.jobApplication.update({
        where: { id: application.id },
        data: { 
          contract: { connect: { id: contract.id } } // ✅ Correct Prisma relation syntax
        },
      });
    }

    // Update job status
    await prisma.roleBrief.update({
      where: { id: jobId },
      data: { 
        status: 'FILLED',
        selectedTalentId: talentId,
      },
    });

    // Create notifications for both parties
    await prisma.notification.createMany({
      data: [
        {
          userId: talentId,
          type: 'CONTRACT_READY',
          title: 'Contract Created! 🎉',
          message: `You've been hired for ${job.title}. Check your contracts tab.`,
          metadata: { contractId: contract.id },
        },
        {
          userId: employerId,
          type: 'CONTRACT_READY',
          title: 'Contract Created',
          message: `Contract for ${job.title} has been created and is now active.`,
          metadata: { contractId: contract.id },
        },
      ],
    });

    return NextResponse.json({ success: true, contract });
  } catch (error) {
    console.error('Error hiring talent:', error);
    return NextResponse.json({ error: 'Failed to hire talent' }, { status: 500 });
  }
}