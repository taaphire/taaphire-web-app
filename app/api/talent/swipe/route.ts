// app/api/talent/swipe/route.ts

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { sendMatchEmail } from '@/lib/email';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { talentId, roleBriefId, action } = await request.json();

    // ==========================================
    // 1. VALIDATE REQUEST
    // ==========================================

    if (!talentId || !roleBriefId || !action) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
        },
        {
          status: 400,
        }
      );
    }

    // ==========================================
    // 2. VERIFY JOB EXISTS
    // ==========================================

    const jobExists = await prisma.roleBrief.findUnique({
      where: {
        id: roleBriefId,
      },

      include: {
        employer: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!jobExists) {
      console.error(
        `❌ Swipe failed: Job ID ${roleBriefId} does not exist in RoleBrief table.`
      );

      return NextResponse.json(
        {
          error:
            'Job not found. Ensure you are swiping on real database jobs, not mock data.',
        },
        {
          status: 404,
        }
      );
    }

    // ==========================================
    // 3. RECORD TALENT SWIPE
    // ==========================================

    await prisma.swipe.create({
      data: {
        talentId,
        swipedId: roleBriefId,
        roleBriefId,
        type: 'TALENT_SWIPE_JOB',
        action,
      },
    });

    // ==========================================
    // 4. ONLY RIGHT / UP CAN CREATE MATCH
    // ==========================================

    let isMatch = false;

    if (action === 'RIGHT' || action === 'UP') {
      // ==========================================
      // 5. CHECK FOR EMPLOYER SWIPE
      // ==========================================

      const employerSwipe = await prisma.swipe.findFirst({
        where: {
          swipedId: talentId,
          roleBriefId,
          type: 'EMPLOYER_SWIPE_TALENT',
          action: {
            in: ['RIGHT', 'UP'],
          },
        },
      });

      if (employerSwipe) {
        isMatch = true;

        // ==========================================
        // 6. FETCH TALENT
        // ==========================================

        const talent = await prisma.talentProfile.findUnique({
          where: {
            id: talentId,
          },
        });

        if (talent && jobExists.employer) {
          // ==========================================
          // 7. SAFE TALENT NAME
          // ==========================================

          const talentName =
            talent.fullName?.trim() || 'Talent';

          // ==========================================
          // 8. CREATE MATCH
          // ==========================================

          const match = await prisma.match.create({
            data: {
              talentId,
              employerId: jobExists.employerId,
              roleBriefId,
              status: 'MATCHED',
            },
          });

          // ==========================================
          // 9. CREATE CONVERSATION
          // ==========================================

          await prisma.conversation.create({
            data: {
              matchId: match.id,
              talentId,
              employerId: jobExists.employerId,
            },
          });

          // ==========================================
          // 10. DETERMINE EMPLOYER EMAIL
          // ==========================================

          const employerEmail =
            (jobExists.employer as any).email ||
            jobExists.employer.user?.email ||
            null;

          // ==========================================
          // 11. SEND MATCH EMAILS
          // ==========================================

          const emailPromises = [];

          // Talent email
          if (talent.email) {
            emailPromises.push(
              sendMatchEmail({
                to: talent.email,
                name: talentName,
                matchType: 'talent',
                otherPartyName:
                  jobExists.employer.companyName ||
                  'Employer',
                jobTitle: jobExists.title,
              })
            );
          }

          // Employer email
          if (employerEmail) {
            emailPromises.push(
              sendMatchEmail({
                to: employerEmail,
                name:
                  jobExists.employer.companyName ||
                  'Employer',
                matchType: 'employer',
                otherPartyName: talentName,
                jobTitle: jobExists.title,
              })
            );
          }

          // Don't allow email failure to break a successful match.
          Promise.all(emailPromises).catch((err) => {
            console.error(
              '❌ Error sending match emails:',
              err
            );
          });
        }
      }
    }

    // ==========================================
    // 12. RETURN RESULT
    // ==========================================

    return NextResponse.json({
      success: true,
      isMatch,
    });
  } catch (error: any) {
    console.error('Swipe error:', error);

    return NextResponse.json(
      {
        error:
          error?.message ||
          'Failed to process swipe',
      },
      {
        status: 500,
      }
    );
  }
}