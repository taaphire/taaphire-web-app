import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { talentId, amount, bankAccountId } = body;

    // 1. Validate amount
    const withdrawAmount = Number(amount);
    if (!withdrawAmount || withdrawAmount <= 0) {
      return NextResponse.json({ error: 'Invalid withdrawal amount' }, { status: 400 });
    }

    // 2. Get Bank Account
    const bankAccount = await prisma.talentPaymentAccount.findUnique({ 
      where: { id: bankAccountId } 
    });

    if (!bankAccount) {
      return NextResponse.json({ error: 'Bank account not found' }, { status: 404 });
    }

    // 3. Get Wallet (match the currency of the bank account, default to USD)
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

    // 4. Check available balance
    if (wallet.availableBalance < withdrawAmount) {
      return NextResponse.json({ 
        error: 'Insufficient available balance',
        available: wallet.availableBalance,
        requested: withdrawAmount
      }, { status: 400 });
    }

    // 5. Calculate fee securely on the backend (e.g., 1%)
    const fee = withdrawAmount * 0.01; 
    const netAmount = withdrawAmount - fee;
    const reference = `WD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    // 6. Reserve Funds (Atomic Update)
    await prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        availableBalance: { decrement: withdrawAmount },
        pendingBalance: { increment: withdrawAmount },
      },
    });

    // 7. Create Ledger Transaction (PENDING)
    const transaction = await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: 'WITHDRAWAL',
        amount: withdrawAmount,
        currency: wallet.currency,
        balanceAfter: wallet.availableBalance - withdrawAmount,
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

    // 8. Call Provider (Flutterwave)
    try {
      const withdrawalResult = await paymentService.initiateWithdrawal({
        amount: netAmount, // Send net amount after fee
        currency: bankAccount.currency,
        bankCode: bankAccount.bankCode || '', 
        accountNumber: bankAccount.accountNumber || '',
        accountName: bankAccount.accountName || 'Talent Withdrawal',
        reference,
        narration: 'TaapHire Withdrawal',
      }, 'flutterwave');

      // 9. Update Transaction to PROCESSING
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: { 
          status: 'PROCESSING', 
          providerTxId: withdrawalResult.providerTxId 
        },
      });

      return NextResponse.json({ 
        success: true, 
        transaction: {
          id: transaction.id,
          reference,
          amount: withdrawAmount,
          fee,
          netAmount,
          status: 'PROCESSING',
        },
        message: 'Withdrawal initiated successfully' 
      });
    } catch (error: any) {
      // Rollback: Return funds to available balance if provider fails immediately
      await prisma.wallet.update({
        where: { id: wallet.id },
        data: {
          availableBalance: { increment: withdrawAmount },
          pendingBalance: { decrement: withdrawAmount },
        },
      });

      await prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: 'FAILED' },
      });

      console.error('Flutterwave withdrawal failed:', error);
      return NextResponse.json({ 
        error: error.message || 'Failed to initiate withdrawal with provider',
        rolledBack: true 
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Withdrawal initiation error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process withdrawal' }, { status: 500 });
  }
}