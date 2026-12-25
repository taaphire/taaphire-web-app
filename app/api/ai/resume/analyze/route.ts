import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { analyzeResume } from '@/lib/ai/gemini';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { resumeId, extractedText, email } = await request.json();
    if (!extractedText || !email) {
      return NextResponse.json({ error: 'Missing data' }, { status: 400 });
    }

    console.log(`📄 Resume analysis request for: ${email}`);
    console.log(`📝 Resume text length: ${extractedText.length} chars`);

    const profile = await prisma.talentProfile.findUnique({ 
      where: { email }
    });
    
    if (!profile) {
      console.error(`❌ Profile not found for: ${email}`);
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const profileContext = {
      skills: profile.skills,
      experience: profile.experience,
      seniorityLevel: profile.seniorityLevel,
      yearsOfExperience: profile.yearsOfExperience,
    };

    console.log(`🤖 Calling analyzeResume...`);
    const analysis = await analyzeResume(extractedText, profileContext, {
      distinctId: profile.id,
      sessionId: null,
      spanName: 'resume_analysis',
    });

    if (!analysis) {
      console.error('❌ analyzeResume returned empty response');
      return NextResponse.json({ error: 'Empty analysis response' }, { status: 500 });
    }

    // First, ensure the resume record exists
const resume = await prisma.talentResume.findUnique({
  where: { id: resumeId }
});

if (!resume) {
  console.error(`❌ Resume not found: ${resumeId}`);
  return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
}

// Then create the analysis
const saved = await prisma.aIResumeAnalysis.create({
  data: { 
    resumeId,  // ✅ Now safe - we verified it exists
    score: analysis.score, 
    result: analysis
  }
});

    console.log(`✅ Resume analysis saved (Score: ${analysis.score})`);
    return NextResponse.json(saved);
  } catch (error: any) {
    console.error('❌ Resume analysis error:', {
      message: error.message,
      status: error.status,
      code: error.code,
      details: error.toString(),
    });

    return NextResponse.json({ 
      error: 'AI service temporarily unavailable',
      debug: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}