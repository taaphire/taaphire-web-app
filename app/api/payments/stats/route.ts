import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType');

    if (!userId || !userType) {
      return NextResponse.json({ error: 'Missing userId or userType' }, { status: 400 });
    }

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    if (userType === 'talent') {
      // ✅ Get the talent's wallet balance
      const wallet = await prisma.wallet.findFirst({
        where: {
          ownerType: 'TALENT',
          ownerId: userId,
          currency: 'USD'
        }
      });

      const availableBalance = wallet?.availableBalance || 0;

      // Get talent's payouts
      const [allPayouts, thisMonthPayouts, lastMonthPayouts] = await Promise.all([
        prisma.payout.findMany({
          where: {
            talentId: userId,
            status: 'COMPLETED'
          },
          include: {
            contract: {
              include: {
                employer: true,
                roleBrief: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.payout.aggregate({
          where: {
            talentId: userId,
            status: 'COMPLETED',
            createdAt: { gte: thisMonthStart }
          },
          _sum: { amount: true }
        }),
        prisma.payout.aggregate({
          where: {
            talentId: userId,
            status: 'COMPLETED',
            createdAt: { gte: lastMonthStart, lte: lastMonthEnd }
          },
          _sum: { amount: true }
        })
      ]);

      // Get pending payouts
      const pendingPayouts = await prisma.payout.aggregate({
        where: {
          talentId: userId,
          status: { in: ['PENDING', 'PROCESSING'] }
        },
        _sum: { amount: true }
      });

      // Get upcoming payouts (payment schedule)
      const upcomingPayouts = await prisma.payout.findMany({
        where: {
          talentId: userId,
          status: { in: ['PENDING', 'PROCESSING'] }
        },
        include: {
          contract: {
            include: {
              employer: true,
              roleBrief: true
            }
          }
        },
        orderBy: { createdAt: 'asc' },
        take: 5
      });

      return NextResponse.json({
        thisMonth: thisMonthPayouts._sum.amount || 0,
        lastMonth: lastMonthPayouts._sum.amount || 0,
        allTime: allPayouts.reduce((sum, p) => sum + p.amount, 0),
        pending: pendingPayouts._sum.amount || 0,
        availableBalance, // ✅ Add wallet balance
        payouts: allPayouts,
        upcomingPayouts
      });
    } else {
      // Employer stats (keep existing logic)
      const [allPayments, thisMonthPayments, lastMonthPayments] = await Promise.all([
        prisma.payment.findMany({
          where: {
            employerId: userId,
            status: 'COMPLETED'
          },
          include: {
            contract: {
              include: {
                talent: true,
                roleBrief: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.payment.aggregate({
          where: {
            employerId: userId,
            status: 'COMPLETED',
            createdAt: { gte: thisMonthStart }
          },
          _sum: { amount: true }
        }),
        prisma.payment.aggregate({
          where: {
            employerId: userId,
            status: 'COMPLETED',
            createdAt: { gte: lastMonthStart, lte: lastMonthEnd }
          },
          _sum: { amount: true }
        })
      ]);

      const pendingPayments = await prisma.payment.aggregate({
        where: {
          employerId: userId,
          status: 'PENDING'
        },
        _sum: { amount: true }
      });

      return NextResponse.json({
        thisMonth: thisMonthPayments._sum.amount || 0,
        lastMonth: lastMonthPayments._sum.amount || 0,
        allTime: allPayments.reduce((sum, p) => sum + p.amount, 0),
        pending: pendingPayments._sum.amount || 0,
        payments: allPayments,
        activeContracts: await prisma.contract.count({
          where: {
            employerId: userId,
            status: 'ACTIVE'
          }
        })
      });
    }
  } catch (error) {
    console.error('Payment stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch payment stats' }, { status: 500 });
  }
}