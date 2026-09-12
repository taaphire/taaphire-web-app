import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { scheduleId, contractId, talentId, amount, currency } = body;

    if (!contractId || !talentId || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Get the contract to find approved deliverables
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { deliverables: true }
    });

    if (!contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    // 2. Find approved deliverables that haven't been paid yet
    const approvedDeliverables = contract.deliverables.filter(
      (d: any) => d.status === 'APPROVED' && (!d.paymentStatus || d.paymentStatus === 'PENDING')
    );

    // 3. Create Payout record
    const payout = await prisma.payout.create({
      data: {
        contractId,
        talentId,
        amount,
        currency: currency || 'USD',
        status: 'PROCESSING',
        provider: 'flutterwave',
        description: `Payment release for ${approvedDeliverables.length} deliverable(s)`,
      },
    });

    // 4. Update deliverable payment status to PROCESSING
    await prisma.contractDeliverable.updateMany({
      where: {
        id: { in: approvedDeliverables.map((d: any) => d.id) },
        contractId: contractId,
      },
      data: {
        paymentStatus: 'PROCESSING',
        paymentReleasedAt: new Date(),
      },
    });

    // TODO: PaymentSchedule update disabled until model is added to schema
    // if (scheduleId) {
    //   await prisma.paymentSchedule.update({
    //     where: { id: scheduleId },
    //     data: {
    //       status: 'PROCESSING',
    //       paidAt: new Date(),
    //     },
    //   }).catch(() => console.log('Schedule update skipped'));
    // }

    return NextResponse.json({ 
      success: true, 
      payout,
      message: 'Payment release initiated successfully' 
    });
  } catch (error) {
    console.error('Error releasing payment:', error);
    return NextResponse.json({ error: 'Failed to release payment' }, { status: 500 });
  }
}