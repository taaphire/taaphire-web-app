import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { analyzeTalentProfile } from '@/lib/ai/gemini';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    console.log(`🔍 Profile analysis request for: ${email}`);

    const profile = await prisma.talentProfile.findUnique({
      where: { email },
      include: { projects: true }
    });

    if (!profile) {
      console.error(`❌ Profile not found for: ${email}`);
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const profileData = {
      bio: profile.bio,
      skills: profile.skills || [],
      experience: profile.experience || [],
      yearsOfExperience: profile.yearsOfExperience,
      seniorityLevel: profile.seniorityLevel,
      availability: profile.availability,
      linkedinUrl: profile.linkedinUrl,
      hourlyRate: profile.hourlyRate,
      completionPercentage: profile.completionPercentage,
      verificationStatus: profile.verificationStatus,
      projects: profile.projects.map((p: any) => ({
        title: p.title,
        description: p.description,
        skills: p.skills,
        link: p.link
      }))
    };

    console.log(`🤖 Calling analyzeTalentProfile...`);
    const analysis = await analyzeTalentProfile(profileData, {
      distinctId: profile.id,
      sessionId: null,
      spanName: 'talent_profile_analysis',
    });

    if (!analysis) {
      console.error('❌ analyzeTalentProfile returned empty response');
      return NextResponse.json({ error: 'Empty analysis response' }, { status: 500 });
    }

    const saved = await prisma.aIProfileAnalysis.upsert({
      where: { talentId: profile.id },
      update: {
        score: analysis.score,
        result: analysis,
        updatedAt: new Date()
      },
      create: {
        talentId: profile.id,
        score: analysis.score,
        result: analysis
      }
    });

    console.log(`✅ Profile analysis saved (Score: ${analysis.score})`);
    return NextResponse.json(saved);
  } catch (error: any) {
    console.error('❌ Profile analysis error:', {
      message: error.message,
      status: error.status,
      code: error.code,
      details: error.toString(),
    });
    
    return NextResponse.json(
      { 
        error: 'AI service temporarily unavailable',
        debug: process.env.NODE_ENV === 'development' ? error.message : undefined
      }, 
      { status: 500 }
    );
  }
}