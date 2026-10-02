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

    // 1. Get the contract
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { 
        deliverables: true,
        employer: true 
      }
    });

    if (!contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    // 2. Find approved deliverables
    const approvedDeliverables = contract.deliverables.filter(
      (d: any) => d.status === 'APPROVED' && (!d.paymentStatus || d.paymentStatus === 'PENDING')
    );

    if (approvedDeliverables.length === 0) {
      return NextResponse.json({ error: 'No approved deliverables to release' }, { status: 400 });
    }

    const walletCurrency = currency || 'USD';

    // 3. Get or create talent's wallet
    let wallet = await prisma.wallet.findUnique({
      where: {
        ownerType_ownerId_currency: {
          ownerType: 'TALENT',
          ownerId: talentId,
          currency: walletCurrency
        }
      }
    });

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: {
          ownerType: 'TALENT',
          ownerId: talentId,
          currency: walletCurrency,
          availableBalance: 0,
          pendingBalance: 0
        }
      });
    }

    // 4. ✅ CREATE PAYOUT WITH STATUS = COMPLETED
    const payout = await prisma.payout.create({
      data: {
        contractId,
        talentId,
        amount,
        currency: walletCurrency,
        status: 'COMPLETED', // ✅ Changed from PROCESSING to COMPLETED
        provider: 'platform', // ✅ Changed from flutterwave to platform
        description: `Payment release for ${approvedDeliverables.length} deliverable(s)`,
      },
    });

    // 5. ✅ UPDATE DELIVERABLE STATUS
    const deliverableUpdate = await prisma.contractDeliverable.updateMany({
        where: {
          id: { in: approvedDeliverables.map((d: any) => d.id) },
          contractId: contractId,
        },
        data: {
          paymentStatus: 'COMPLETED',
          paymentReleasedAt: new Date(),
        },
      });

    console.log(`✅ Updated ${deliverableUpdate.count} deliverables to COMPLETED`);

    const verifyDeliverables = await prisma.contractDeliverable.findMany({
        where: {
          contractId: contractId,
          id: { in: approvedDeliverables.map((d: any) => d.id) }
        },
        select: {
          id: true,
          paymentStatus: true,
          paymentReleasedAt: true
        }
      });

    console.log('📋 Verification:', verifyDeliverables);

    // 6. ✅ ADD FUNDS TO TALENT'S WALLET (THIS WAS MISSING!)
    const walletUpdate = await prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        availableBalance: { increment: amount }
      }
    });
    console.log(`✅ Wallet updated: ${walletUpdate.availableBalance}`);

    // 7. ✅ CREATE TRANSACTION RECORD
    await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: 'TALENT_PAYOUT',
        amount: amount,
        currency: walletCurrency,
        balanceAfter: wallet.availableBalance + amount,
        status: 'COMPLETED',
        reference: `PAYOUT-${contractId}`,
        description: `Payment released for contract ${contractId}`,
        metadata: {
          contractId,
          employerName: contract.employer?.companyName || 'Unknown',
          deliverableCount: approvedDeliverables.length
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      payout,
      message: 'Payment released successfully and added to talent wallet' 
    });
  } catch (error) {
    console.error('Error releasing payment:', error);
    return NextResponse.json({ error: 'Failed to release payment' }, { status: 500 });
  }
}