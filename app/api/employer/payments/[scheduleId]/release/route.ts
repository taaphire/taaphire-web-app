import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: { scheduleId: string } }
) {
  try {
    const { scheduleId } = params;

    const schedule = await prisma.paymentSchedule.update({
      where: { id: scheduleId },
      data: {
        status: 'COMPLETED',
        paidAt: new Date()
      }
    });

    // Create payment release record
    await prisma.paymentRelease.create({
      data: {
        scheduleId,
        amount: schedule.amount,
        currency: schedule.contract?.currency || 'USD',
        status: 'COMPLETED',
        releasedAt: new Date(),
        processedAt: new Date(),
        transactionId: `TXN-${Date.now()}`
      }
    });

    return NextResponse.json({ success: true, schedule });
  } catch (error) {
    console.error('Error releasing payment:', error);
    return NextResponse.json({ error: 'Failed to release payment' }, { status: 500 });
  }
}