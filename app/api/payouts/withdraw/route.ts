import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { talentId, amount } = body;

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
        talentId,
        amount,
        currency: 'USD',
        status: 'PENDING',
        provider: 'flutterwave',
        talentAccountId: paymentAccount.id,
        description: 'Withdrawal request'
      }
    });

    return NextResponse.json({ 
      success: true, 
      payout,
      message: 'Withdrawal request submitted successfully' 
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    return NextResponse.json({ error: 'Failed to process withdrawal' }, { status: 500 });
  }
}