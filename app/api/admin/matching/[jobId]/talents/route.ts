import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;

    const job = await prisma.roleBrief.findUnique({
      where: { id: jobId },
      select: { skills: true }
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const allTalents = await prisma.talentProfile.findMany({
      where: { isVerified: true },
      include: { projects: true }
    });

    const matchedTalents = allTalents.map(talent => {
      const jobSkills = job.skills.map(s => s.toLowerCase());
      const talentSkills = talent.skills.map(s => s.toLowerCase());
      
      const matchedSkills = talent.skills.filter(skill => 
        jobSkills.some(jobSkill => 
          jobSkill.includes(skill.toLowerCase()) || skill.toLowerCase().includes(jobSkill)
        )
      );

      const skillsMatchScore = (matchedSkills.length / Math.max(jobSkills.length, 1)) * 60;
      const trustScoreComponent = (talent.trustScore / 50) * 40;
      const totalMatchScore = skillsMatchScore + trustScoreComponent;

      return {
        ...talent,
        matchedSkills,
        matchScore: Math.round(totalMatchScore),
        applicationStatus: 'NONE'
      };
    });

    const applications = await prisma.jobApplication.findMany({
      where: { roleBriefId: jobId }
    });

    const talentsWithStatus = matchedTalents.map(talent => {
      const application = applications.find(app => app.talentId === talent.id);
      return {
        ...talent,
        applicationStatus: application?.status || 'NONE'
      };
    });

    talentsWithStatus.sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json({ talents: talentsWithStatus });
  } catch (error) {
    console.error('Error fetching talents:', error);
    return NextResponse.json({ error: 'Failed to fetch talents' }, { status: 500 });
  }
}