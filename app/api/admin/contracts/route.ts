import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const contracts = await prisma.contract.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        talent: { select: { fullName: true, email: true } },
        employer: { select: { companyName: true, user: { select: { email: true } } } },
      }
    });

    const formatted = contracts.map((c: any) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      totalValue: c.totalValue,
      currency: c.currency,
      startDate: c.startDate,
      endDate: c.endDate,
      createdAt: c.createdAt,
      talentName: c.talent?.fullName || 'Unknown Talent',
      talentEmail: c.talent?.email || 'N/A',
      employerName: c.employer?.companyName || 'Unknown Employer',
      employerEmail: c.employer?.user?.email || 'N/A',
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Error fetching contracts:', error);
    return NextResponse.json({ error: 'Failed to fetch contracts' }, { status: 500 });
  }
}