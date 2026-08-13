import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { employerId, talentId, roleBriefId, action } = await request.json();

    if (!employerId || !talentId || !roleBriefId || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Record the employer's swipe on the talent
    await prisma.swipe.create({
      data: {
        employerId: employerId,
        swipedId: talentId, 
        roleBriefId: roleBriefId,
        type: 'EMPLOYER_SWIPE_TALENT',
        action: action,
      },
    });

    // 2. Check for a match (if employer swiped RIGHT/UP)
    let isMatch = false;
    if (action === 'RIGHT' || action === 'UP') {
      const talentSwipe = await prisma.swipe.findFirst({
        where: {
          talentId: talentId,
          swipedId: roleBriefId,
          type: 'TALENT_SWIPE_JOB',
          action: { in: ['RIGHT', 'UP'] },
        },
      });

      if (talentSwipe) {
        isMatch = true;
        // Create a Match record
        await prisma.match.create({
          data: {
            talentId: talentId,
            employerId: employerId,
            roleBriefId: roleBriefId,
          }
        }).catch(() => { /* Match might already exist, ignore */ });
      }
    }

    return NextResponse.json({ success: true, isMatch });
  } catch (error: any) {
    console.error('Employer swipe error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process swipe' }, { status: 500 });
  }
}