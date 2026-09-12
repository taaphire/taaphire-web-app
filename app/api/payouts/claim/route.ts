import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { contractId, talentId } = body;

    // Get approved deliverables
    const deliverables = await prisma.contractDeliverable.findMany({
      where: {
        contractId,
        status: 'APPROVED',
        paymentStatus: 'PENDING'
      }
    });

    if (deliverables.length === 0) {
      return NextResponse.json({ error: 'No approved deliverables to claim' }, { status: 400 });
    }

    const totalAmount = deliverables.reduce((sum, d) => sum + (d.paymentAmount || 0), 0);

    // Get talent's payment account
    const paymentAccount = await prisma.talentPaymentAccount.findFirst({
      where: {
        talentId,
        isDefault: true
      }
    });

    if (!paymentAccount) {
      return NextResponse.json({ 
        error: 'Please add a payment account first',
        needsAccount: true 
      }, { status: 400 });
    }

    // Create payout record
    const payout = await prisma.payout.create({
      data: {
        contractId,
        talentId,
        amount: totalAmount,
        currency: 'USD',
        status: 'PENDING',
        provider: 'flutterwave',
        talentAccountId: paymentAccount.id,
        metadata: {
          deliverableIds: deliverables.map(d => d.id)
        }
      }
    });

    // Update deliverable payment status
    await prisma.contractDeliverable.updateMany({
      where: {
        id: { in: deliverables.map(d => d.id) }
      },
      data: {
        paymentStatus: 'PROCESSING',
        paymentReleasedAt: new Date()
      }
    });

    return NextResponse.json({ 
      success: true, 
      payout,
      message: 'Payout initiated successfully' 
    });
  } catch (error) {
    console.error('Error claiming payout:', error);
    return NextResponse.json({ error: 'Failed to claim payout' }, { status: 500 });
  }
}