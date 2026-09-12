import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const contractId = searchParams.get('contractId');
    const talentId = searchParams.get('talentId');
    const employerId = searchParams.get('employerId');

    const where: any = {};
    if (contractId) where.contractId = contractId;
    if (talentId) where.talentId = talentId;
    
    // If employerId is provided, we need to join through contract
    if (employerId) {
      where.contract = { employerId };
    }

    const payouts = await prisma.payout.findMany({
      where,
      include: {
        contract: {
          include: {
            employer: true,
            talent: true,
            roleBrief: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ payouts });
  } catch (error) {
    console.error('Error fetching payouts:', error);
    return NextResponse.json({ error: 'Failed to fetch payouts' }, { status: 500 });
  }
}