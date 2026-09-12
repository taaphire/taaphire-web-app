import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment/payment-service';  // ← Fix this path

const prisma = new PrismaClient();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const tx_ref = searchParams.get('tx_ref');
  const transaction_id = searchParams.get('transaction_id');

  // ✅ FOR TESTING & RELIABILITY: Verify payment server-side when user returns
  if (status === 'successful' && (transaction_id || tx_ref)) {
    try {
      console.log("🔍 Verifying payment. TX Ref:", tx_ref, "Transaction ID:", transaction_id);
      
      const verifyId = transaction_id || tx_ref;
      
      if (!verifyId) {
        throw new Error('No transaction ID or reference found');
      }
      
      const verification = await paymentService.verifyPayment(verifyId, 'flutterwave');
      
      console.log("✅ Verification result:", verification);

      if (verification.status === 'success') {
        const { contractId, employerId } = verification.metadata || {};

        if (tx_ref) {
          await prisma.payment.updateMany({
            where: { providerTxId: tx_ref },
            data: {
              status: 'COMPLETED',
              paymentDate: new Date(),
            },
          });
        }

        if (contractId) {
          await prisma.contract.update({
            where: { id: contractId },
            data: {
              fundingStatus: 'FUNDED',
              status: 'ACTIVE',
            },
          });
          console.log(`✅ Contract ${contractId} successfully updated to FUNDED`);
        }
      }
    } catch (error) {
      console.error("❌ Payment verification failed:", error);
    }
  }

  const redirectUrl = status === 'successful' 
    ? `${process.env.NEXT_PUBLIC_APP_URL}/employer/dashboard?tab=contracts&payment=success`
    : `${process.env.NEXT_PUBLIC_APP_URL}/employer/dashboard?tab=contracts&payment=failed`;

  return NextResponse.redirect(redirectUrl);
}