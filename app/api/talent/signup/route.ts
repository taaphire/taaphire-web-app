import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('📥 API: Received talent signup for:', body.email);

    const {
      email,
      phone,
      countryCode,
      country,
      fullName,
      skills,
      experience,
      yearsOfExperience,
      bio,
      hourlyRate,
      availability,
      projects = [],
    } = body;

    // Basic validation
    if (!email || !phone || !skills || skills.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if user exists in waitlist to link them later
    const existingWaitlist = await prisma.waitlist.findUnique({
      where: { email },
    });

    // Calculate completion metrics
    const completionStep = calculateCompletionStep(body);
    const completionPercentage = calculateCompletionPercentage(body);
    const profileLevel = determineProfileLevel(body);

    // Prepare projects data for Prisma nested create
    const projectsData = projects.map((p: any) => ({
      title: p.title,
      description: p.description || '',
      projectUrl: p.projectUrl || '',
      skills: p.skills || [],
    }));

    // Create or update talent profile
    const talentProfile = await prisma.talentProfile.upsert({
      where: { email },
      update: {
        phone,
        countryCode,
        country,
        fullName,
        skills,
        experience: experience || undefined,
        yearsOfExperience: yearsOfExperience || undefined,
        bio: bio || undefined,
        hourlyRate: hourlyRate || undefined,
        availability: availability || 'AVAILABLE',
        completionStep,
        completionPercentage,
        profileLevel,
        // Overwrite projects on update for simplicity in MVP
        projects: {
          deleteMany: {},
          create: projectsData,
        },
      },
      create: {
        email,
        phone,
        countryCode,
        country,
        fullName,
        skills,
        experience: experience || undefined,
        yearsOfExperience: yearsOfExperience || undefined,
        bio: bio || undefined,
        hourlyRate: hourlyRate || undefined,
        availability: availability || 'AVAILABLE',
        completionStep,
        completionPercentage,
        profileLevel,
        projects: {
          create: projectsData,
        },
      },
    });

    // Link back to waitlist if they came from there
    if (existingWaitlist) {
      await prisma.waitlist.update({
        where: { email },
        data: { talentProfileId: talentProfile.id },
      });
    }

    console.log('✅ API: Successfully created/updated profile:', talentProfile.id);

    return NextResponse.json({
      success: true,
      data: talentProfile,
    });
  } catch (error) {
    console.error('❌ Talent signup error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create profile', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

// --- Helper Functions ---

function calculateCompletionStep(data: any): number {
  let step = 0;
  if (data.email && data.phone) step = 1;
  if (data.skills && data.skills.length > 0) step = 2;
  if (data.experience || data.yearsOfExperience) step = 3;
  if (data.bio && data.hourlyRate) step = 4;
  if (data.projects && data.projects.length > 0) step = 5;
  return step;
}

function calculateCompletionPercentage(data: any): number {
  const fields = [
    data.email,
    data.phone,
    data.skills?.length > 0,
    data.experience,
    data.yearsOfExperience,
    data.bio,
    data.hourlyRate,
    data.projects?.length > 0,
  ].filter(Boolean).length;
  
  return Math.round((fields / 8) * 100);
}

function determineProfileLevel(data: any) {
  if (!data.email || !data.phone) return 'WAITLIST';
  if (!data.skills || data.skills.length === 0) return 'REGISTERED';
  if (!data.experience || !data.bio) return 'PROFILE_BASIC';
  return 'PROFILE_COMPLETE';
}