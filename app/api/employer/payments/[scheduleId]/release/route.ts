// import { NextResponse } from 'next/server';
// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

// export async function POST(
//   request: Request,
//   { params }: { params: Promise<{ scheduleId: string }> }
// ) {
//   try {
//     const { scheduleId } = await params;

//     // 1. Update the schedule and INCLUDE the contract relation
//     const schedule = await prisma.paymentSchedule.update({
//       where: { id: scheduleId },
//       data: {
//         status: 'COMPLETED',
//         paidAt: new Date()
//       },
//       include: {
//         contract: true // <-- This makes schedule.contract available
//       }
//     });

//     // 2. Create the payment release record
//     await prisma.paymentRelease.create({
//       data: {
//         scheduleId,
//         amount: schedule.amount,
//         currency: schedule.contract?.currency || 'USD',
//         status: 'COMPLETED',
//         releasedAt: new Date(),
//         processedAt: new Date(),
//         transactionId: `TXN-${Date.now()}`
//       }
//     });

//     return NextResponse.json({ success: true, schedule });
//   } catch (error) {
//     console.error('Error releasing payment:', error);
//     return NextResponse.json({ error: 'Failed to release payment' }, { status: 500 });
//   }
// }
import { NextResponse } from 'next/server';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ scheduleId: string }> }
) {
  return NextResponse.json(
    { error: 'Payment release feature is still in development' }, 
    { status: 501 }
  );
}