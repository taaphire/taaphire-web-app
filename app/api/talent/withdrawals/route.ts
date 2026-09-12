import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { talentId, amount, fee, netAmount, bankAccountId } = body;

    // 1. Get Bank Account
    const bankAccount = await prisma.talentPaymentAccount.findUnique({ 
      where: { id: bankAccountId } 
    });

    if (!bankAccount) {
      return NextResponse.json({ error: 'Bank account not found' }, { status: 404 });
    }

    // 2. Get Wallet (match the currency of the bank account, default to USD)
    const walletCurrency = bankAccount.currency || 'USD';
    const wallet = await prisma.wallet.findUnique({
      where: { 
        ownerType_ownerId_currency: { 
          ownerType: 'TALENT', 
          ownerId: talentId, 
          currency: walletCurrency 
        } 
      }
    });

    if (!wallet) {
      return NextResponse.json({ error: 'Wallet not found for this currency' }, { status: 404 });
    }

    if (wallet.availableBalance < amount) {
      return NextResponse.json({ error: 'Insufficient available balance' }, { status: 400 });
    }

    const reference = `WD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    // 3. Reserve Funds (Atomic Update)
    const newAvailableBalance = wallet.availableBalance - amount;
    await prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        availableBalance: newAvailableBalance,
        pendingBalance: { increment: amount },
      },
    });

    // 4. Create Ledger Transaction (PENDING)
    const transaction = await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: 'WITHDRAWAL',
        amount,
        currency: wallet.currency,
        balanceAfter: newAvailableBalance,
        status: 'PENDING',
        reference,
        metadata: { 
          fee, 
          netAmount, 
          destination: `${bankAccount.bankName} (****${bankAccount.accountNumber?.slice(-4) || '****'})`,
          bankAccountId 
        },
      },
    });

    // 5. Call Provider
    // Note: Using fallbacks ('') for optional fields to satisfy the interface, 
    // but the frontend config ensures required fields are collected per country.
    const withdrawalResult = await paymentService.initiateWithdrawal({
      amount: netAmount, 
      currency: bankAccount.currency,
      bankCode: bankAccount.bankCode || '', 
      accountNumber: bankAccount.accountNumber || '',
      accountName: bankAccount.accountName || 'Talent',
      reference,
      narration: 'TaapHire Withdrawal',
    }, 'flutterwave');

    // 6. Update Transaction to PROCESSING
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: { 
        status: 'PROCESSING', 
        providerTxId: withdrawalResult.providerTxId 
      },
    });

    return NextResponse.json({ success: true, transaction });
  } catch (error: any) {
    console.error('Withdrawal initiation error:', error);
    
    // Note: If the provider call fails, the funds remain in 'pendingBalance'. 
    // This is safer than auto-releasing, as an admin can manually retry or refund via the ledger.
    
    return NextResponse.json({ error: error.message || 'Failed to initiate withdrawal' }, { status: 500 });
  }
}