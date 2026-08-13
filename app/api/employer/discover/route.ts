import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const employerId = searchParams.get('employerId');

    console.log('🔍 [Employer Discover] Received employerId:', employerId);

    if (!employerId) {
      return NextResponse.json({ error: 'Employer ID required' }, { status: 400 });
    }

    // Fetch swipes specifically for this employer's roles
    const interestedSwipes = await prisma.swipe.findMany({
      where: {
        type: 'TALENT_SWIPE_JOB',
        action: { in: ['RIGHT', 'UP'] },
        roleBrief: {
          employerId: employerId,
        },
      },
      include: {
        talentProfile: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profilePhoto: true,
            skills: true,
            trustScore: true,
            isVerified: true,
            idVerificationStatus: true,
            livenessVerificationStatus: true,
            hourlyRate: true,
            availability: true,
            bio: true,
            projects: true,
          },
        },
        roleBrief: {
          select: {
            id: true,
            title: true,
            skills: true,
            employerId: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('✅ [Employer Discover] Swipes found for this employer:', interestedSwipes.length);

    // Calculate match scores for each talent
    const talentsWithScores = interestedSwipes
      // ✅ Filter out any orphaned swipes where the talent or job was deleted
      .filter((swipe) => swipe.talentProfile !== null && swipe.roleBrief !== null)
      .map((swipe) => {
        const talent = swipe.talentProfile!;
        const job = swipe.roleBrief!;

        // 1. Calculate skills match score
        const jobSkills = (job.skills || []).map((s: string) => s.toLowerCase());
        const matchedSkills = (talent.skills || []).filter((skill: string) =>
          jobSkills.some((jobSkill: string) =>
            jobSkill.includes(skill.toLowerCase()) || skill.toLowerCase().includes(jobSkill)
          )
        );

        const skillsMatchScore = jobSkills.length > 0
          ? Math.round((matchedSkills.length / jobSkills.length) * 100)
          : 0;

        // 2. Calculate verification score
        const idVerified = talent.idVerificationStatus === 'APPROVED' ? 50 : 0;
        const livenessVerified = talent.livenessVerificationStatus === 'APPROVED' ? 50 : 0;
        const verificationScore = idVerified + livenessVerified;

        // 3. Calculate overall weighted match score
        const overallMatchScore = Math.round(
          (skillsMatchScore * 0.6) +
          ((talent.trustScore || 0) * 0.25) +
          (verificationScore * 0.15)
        );

        return {
          swipeId: swipe.id,
          roleBriefId: job.id,
          jobTitle: job.title,
          talent: {
            id: talent.id,
            fullName: talent.fullName,
            profilePhoto: talent.profilePhoto,
            skills: talent.skills || [],
            matchedSkills: matchedSkills,
            hourlyRate: talent.hourlyRate,
            availability: talent.availability,
            bio: talent.bio,
            projectsCount: Array.isArray(talent.projects) ? talent.projects.length : 0,
          },
          scores: {
            skillsMatch: skillsMatchScore,
            trustScore: talent.trustScore || 0,
            verificationScore: verificationScore,
            overallMatch: overallMatchScore,
          },
          isVerified: talent.isVerified,
          swipedAt: swipe.createdAt,
        };
      });

    // Sort by overall match score (highest first)
    talentsWithScores.sort((a, b) => b.scores.overallMatch - a.scores.overallMatch);

    return NextResponse.json({ 
      talents: talentsWithScores,
      total: talentsWithScores.length,
    });
  } catch (error) {
    console.error('❌ [Employer Discover] Error fetching discover talents:', error);
    return NextResponse.json({ error: 'Failed to fetch discover talents' }, { status: 500 });
  }
}