import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    console.log("📩 Webhook received:", payload);
    
    const webhookResult = await paymentService.handleWebhook(payload, 'flutterwave');
    
    if (!webhookResult.verified) {
      console.error("❌ Invalid webhook signature");
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    const { eventType, data } = webhookResult;
    console.log("📋 Event type:", eventType);

    // ==========================================
    // 1. Handle Contract Funding (Employer -> Platform)
    // ==========================================
    if (eventType === 'charge.completed' || eventType === 'successful') {
      const { meta } = data;
      const { contractId, employerId } = meta || {};

      if (!contractId) {
        console.warn("⚠️ No contractId in webhook metadata");
        return NextResponse.json({ status: 'ignored' });
      }

      // Verify payment server-side
      const verification = await paymentService.verifyPayment(data.tx_ref, 'flutterwave');
      console.log("✅ Payment verification:", verification);

      if (verification.status === 'success') {
        // Check for idempotency
        const existingPayment = await prisma.payment.findFirst({
          where: { providerTxId: data.tx_ref },
        });

        if (existingPayment && existingPayment.status === 'COMPLETED') {
          console.log(`⚠️ Payment ${data.tx_ref} already processed`);
          return NextResponse.json({ status: 'success' });
        }

        // Update payment record
        await prisma.payment.updateMany({
          where: { providerTxId: data.tx_ref },
          data: {
            status: 'COMPLETED',
            paymentDate: new Date(),
          },
        });

        // Update contract funding status
        await prisma.contract.update({
          where: { id: contractId },
          data: {
            fundingStatus: 'FUNDED',
            status: 'ACTIVE',
          },
        });

        console.log(`✅ Contract ${contractId} funded successfully!`);
      }
    }

    // ==========================================
    // 2. Handle Talent Withdrawals (Platform -> Talent)
    // ==========================================
    if (eventType === 'transfer.completed' || eventType === 'transfer.failed') {
      const { reference, status } = data; // Flutterwave transfer status is 'SUCCESSFUL' or 'FAILED'

      const transaction = await prisma.transaction.findFirst({
        where: { reference, type: 'WITHDRAWAL' },
        include: { wallet: true },
      });

      if (!transaction) {
        console.warn(`⚠️ No transaction found for reference: ${reference}`);
        return NextResponse.json({ status: 'ignored' });
      }

      const amount = transaction.amount;

      if (status === 'SUCCESSFUL') {
        // Finalize: Remove from pending balance
        await prisma.wallet.update({
          where: { id: transaction.walletId },
          data: { pendingBalance: { decrement: amount } },
        });
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { status: 'COMPLETED' },
        });
        console.log(`✅ Withdrawal ${reference} completed successfully!`);
      } else {
        // Fail: Release hold back to available balance
        await prisma.wallet.update({
          where: { id: transaction.walletId },
          data: { 
            pendingBalance: { decrement: amount },
            availableBalance: { increment: amount },
          },
        });
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { status: 'FAILED' },
        });
        console.log(`❌ Withdrawal ${reference} failed. Funds released back to wallet.`);
      }
    }

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error("❌ Webhook error:", error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}