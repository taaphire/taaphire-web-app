import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ worksheetId: string }> }
) {
  try {
    const { worksheetId } = await params;
    const { status, reviewNotes, approvedAmount } = await request.json();

    if (!status) {
      return NextResponse.json({ error: 'Status required' }, { status: 400 });
    }

    const worksheet = await prisma.worksheet.update({
      where: { id: worksheetId },
      data: {
        status,
        reviewNotes,
        approvedAmount: approvedAmount || null,
        reviewedAt: new Date(),
        reviewedBy: 'Employer'
      }
    });

    // TODO: Payment schedule creation disabled until model is added to schema
    // if (status === 'APPROVED' && approvedAmount) {
    //   const application = await prisma.jobApplication.findUnique({
    //     where: { id: worksheet.applicationId },
    //     include: { contract: true }
    //   });
    //
    //   if (application?.contract) {
    //     await prisma.paymentSchedule.create({
    //       data: {
    //         contractId: application.contract.id,
    //         milestoneName: worksheet.title,
    //         amount: approvedAmount,
    //         dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    //         status: 'PENDING',
    //         worksheetId: worksheet.id
    //       }
    //     });
    //   }
    // }

    return NextResponse.json({ success: true, worksheet });
  } catch (error) {
    console.error('Error reviewing worksheet:', error);
    return NextResponse.json({ error: 'Failed to review worksheet' }, { status: 500 });
  }
}