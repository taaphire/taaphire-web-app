import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const employerId = searchParams.get('employerId');

    if (!employerId) {
      return NextResponse.json({ error: 'Employer ID is required' }, { status: 400 });
    }

    console.log('🔍 Fetching payments for employer:', employerId);

    // ✅ Filter payments through the Contract relationship
    const payments = await prisma.payment.findMany({
      where: {
        contract: {
          employerId: employerId, // This ensures we only get payments for this employer's contracts
        },
      },
      include: {
        contract: {
          include: {
            roleBrief: true,
            talent: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`✅ Found ${payments.length} payments for employer ${employerId}`);
    return NextResponse.json({ payments });
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}