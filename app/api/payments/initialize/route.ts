import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { paymentService } from '@/lib/payment';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { contractId, provider = 'flutterwave' } = body;

    // Get contract and verify employer ownership
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        employer: true,
        talent: true,
        deliverables: true,
      },
    });

    if (!contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    // Verify employer owns this contract (you'll need to get employer ID from session)
    // const session = await getSession();
    // if (contract.employerId !== session.userId) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    // }

        // Calculate total amount (fallback to contract.totalValue if deliverables lack amounts)
    const totalAmount = contract.totalValue || contract.deliverables?.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0) || 0;

    if (totalAmount <= 0) {
      return NextResponse.json({ error: 'No amount to fund. Please ensure deliverables have a payment amount assigned.' }, { status: 400 });
    }

    // Initialize payment with provider
    const paymentInit = await paymentService.initializePayment(
      {
        amount: totalAmount,
        currency: contract.currency || 'USD',
        email: contract.employer.billingEmail || 'employer@example.com', // Get from employer profile
        contractId,
        employerId: contract.employerId,
        metadata: {
          contractNumber: contract.contractNumber,
          talentName: contract.talent.fullName,
        },
      },
      provider
    );

    console.log("🔔 Flutterwave Payment Init Response:", paymentInit);

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        contractId,
        employerId: contract.employerId,
        amount: totalAmount,
        currency: contract.currency || 'USD',
        status: 'PENDING',
        provider,
        providerTxId: paymentInit.reference,
      },
    });

    // Update contract funding status
    await prisma.contract.update({
      where: { id: contractId },
      data: { fundingStatus: 'FUNDING_PENDING' },
    });

    return NextResponse.json({
      authorizationUrl: paymentInit.authorizationUrl,
      reference: paymentInit.reference,
      paymentId: payment.id,
    });
  } catch (error) {
    console.error('Payment initialization error:', error);
    return NextResponse.json({ error: 'Failed to initialize payment' }, { status: 500 });
  }
}