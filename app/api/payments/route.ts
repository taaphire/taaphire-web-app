import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const employerId = searchParams.get('employerId');
    const talentId = searchParams.get('talentId');

    let whereClause: any = {};
    
    if (employerId) {
      whereClause.employerId = employerId;
    } else if (talentId) {
      // For talent, we query payouts instead
      const payouts = await prisma.payout.findMany({
        where: { talentId },
        include: {
          contract: {
            include: {
              employer: true,
              roleBrief: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      
      return NextResponse.json({ payouts });
    }

    const payments = await prisma.payment.findMany({
      where: whereClause,
      include: {
        contract: {
          include: {
            talent: true,
            roleBrief: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ payments });
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}