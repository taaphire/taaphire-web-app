import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        contract: { 
          include: {
            talent: { select: { fullName: true } },
            employer: { select: { companyName: true } }
          }
        }
      }
    });

    const formatted = payments.map((p: any) => ({
      id: p.id,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      createdAt: p.createdAt,
      paymentDate: p.paymentDate,
      contractTitle: p.contract?.title || 'Unknown Contract',
      talentName: p.contract?.talent?.fullName || 'Unknown',
      employerName: p.contract?.employer?.companyName || 'Unknown',
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}