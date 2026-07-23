import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: { jobId: string } }
) {
  try {
    const { jobId } = params;

    // Get the job with skills
    const job = await prisma.roleBrief.findUnique({
      where: { id: jobId },
      select: { skills: true }
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Get all verified talent profiles
    const allTalents = await prisma.talentProfile.findMany({
      where: {
        isVerified: true
      },
      include: {
        projects: true
      }
    });

    // Calculate match score for each talent
    const matchedTalents = allTalents.map(talent => {
      const jobSkills = job.skills.map(s => s.toLowerCase());
      const talentSkills = talent.skills.map(s => s.toLowerCase());
      
      const matchedSkills = talent.skills.filter(skill => 
        jobSkills.some(jobSkill => 
          jobSkill.includes(skill.toLowerCase()) || skill.toLowerCase().includes(jobSkill)
        )
      );

      const skillsMatchScore = (matchedSkills.length / Math.max(jobSkills.length, 1)) * 60; // 60% weight
      const trustScoreComponent = (talent.trustScore / 50) * 40; // 40% weight
      
      const totalMatchScore = skillsMatchScore + trustScoreComponent;

      return {
        ...talent,
        matchedSkills,
        matchScore: Math.round(totalMatchScore),
        applicationStatus: 'NONE'
      };
    });

    // Get existing applications for this job
    const applications = await prisma.jobApplication.findMany({
      where: { roleBriefId: jobId }
    });

    // Merge application status
    const talentsWithStatus = matchedTalents.map(talent => {
      const application = applications.find(app => app.talentId === talent.id);
      return {
        ...talent,
        applicationStatus: application?.status || 'NONE'
      };
    });

    // Sort by match score (descending)
    talentsWithStatus.sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json({ talents: talentsWithStatus });
  } catch (error) {
    console.error('Error fetching talents:', error);
    return NextResponse.json({ error: 'Failed to fetch talents' }, { status: 500 });
  }
}