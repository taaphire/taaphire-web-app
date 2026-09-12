import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ownerId = searchParams.get('ownerId');
    const ownerType = searchParams.get('ownerType'); // 'TALENT' | 'EMPLOYER' | 'PLATFORM'
    const currency = searchParams.get('currency') || 'USD';

    if (!ownerId || !ownerType) {
      return NextResponse.json(
        { error: 'Missing ownerId or ownerType' },
        { status: 400 }
      );
    }

    const wallet = await prisma.wallet.findUnique({
      where: {
        ownerType_ownerId_currency: {
          ownerType: ownerType as any,
          ownerId,
          currency,
        },
      },
    });

    if (!wallet) {
      // Create wallet if it doesn't exist
      const newWallet = await prisma.wallet.create({
        data: {
          ownerType: ownerType as any,
          ownerId,
          currency,
          availableBalance: 0,
          pendingBalance: 0,
        },
      });
      return NextResponse.json(newWallet);
    }

    return NextResponse.json(wallet);
  } catch (error) {
    console.error('Wallet balance error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wallet balance' },
      { status: 500 }
    );
  }
}