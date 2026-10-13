import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function calculateCompletionPercentage(data: any): number {
  let score = 0;
  if (data.fullName) score += 10;
  if (data.country) score += 5;
  if (data.portfolioUrl) score += 10;
  if (data.bio && data.bio.length > 20) score += 15;
  if (data.experience) score += 10;
  if (data.availability) score += 5;
  if (data.hourlyRate) score += 5;
  if (data.skills && data.skills.length > 0) score += 20;
  if (data.projects && data.projects.length > 0) score += 20;
  return Math.min(score, 100);
}

function determineProfileLevel(data: any, completionPercentage: number): string {
  if (!data.skills || data.skills.length === 0) return 'REGISTERED';
  if (!data.bio || !data.experience) return 'PROFILE_BASIC';
  if (completionPercentage >= 80) return 'PROFILE_COMPLETE';
  return 'PROFILE_BASIC';
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 401 });
    }

    const profile = await prisma.talentProfile.findUnique({
      where: { email },
      include: { 
        projects: true,
        user: {
          select: {
            username: true,
            email: true
          }
        }
      },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // ✅ Simply return the profile. No complex derived calculations needed anymore.
    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body.email;

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 401 });
    }

    const currentProfile = await prisma.talentProfile.findUnique({
      where: { email }
    });

    if (!currentProfile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const updateData: any = {};
    
    if (body.fullName !== undefined) updateData.fullName = body.fullName;
    if (body.country !== undefined) updateData.country = body.country;
    if (body.bio !== undefined) updateData.bio = body.bio;
    if (body.experience !== undefined) updateData.experience = body.experience;
    if (body.seniorityLevel !== undefined) updateData.seniorityLevel = body.seniorityLevel;
    if (body.availability !== undefined) updateData.availability = body.availability;
    if (body.hourlyRate !== undefined) updateData.hourlyRate = body.hourlyRate;
    if (body.linkedinUrl !== undefined) updateData.linkedinUrl = body.linkedinUrl;
    if (body.dribbbleUrl !== undefined) updateData.dribbbleUrl = body.dribbbleUrl;
    if (body.portfolioUrl !== undefined) updateData.portfolioUrl = body.portfolioUrl;
    if (body.profilePhoto !== undefined) updateData.profilePhoto = body.profilePhoto;
    if (body.skills !== undefined) updateData.skills = body.skills;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.countryCode !== undefined) updateData.countryCode = body.countryCode;

    if (body.projects !== undefined && Array.isArray(body.projects)) {
      updateData.projects = {
        deleteMany: {},
        create: body.projects.map((p: any) => ({
          title: p.title,
          description: p.description || '',
          projectUrl: p.projectUrl || '',
          skills: p.skills || [],
        })),
      };
    }

    // Calculate progressive metrics
    const mergedData = { ...currentProfile, ...body };
    const completionPercentage = calculateCompletionPercentage(mergedData);
    updateData.completionPercentage = completionPercentage;
    
    const profileLevel = determineProfileLevel(mergedData, completionPercentage);
    updateData.profileLevel = profileLevel;
    
    let completionStep = 1;
    if (body.skills && body.skills.length > 0) completionStep = 2;
    if (body.experience || body.bio) completionStep = 3;
    if (body.projects && body.projects.length > 0) completionStep = 4;
    if (completionPercentage >= 80) completionStep = 5;
    updateData.completionStep = completionStep;

    // ✅ REMOVED: ID/Liveness verification calculations

    const updatedProfile = await prisma.talentProfile.update({
      where: { email },
      data: updateData,
      include: { 
        projects: true,
        user: true
      },
    });

    console.log('✅ Profile updated:', updatedProfile.id, '| Completion:', updatedProfile.completionPercentage + '%', '| Level:', updatedProfile.profileLevel);
    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}