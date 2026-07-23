import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to ensure derived fields are always calculated correctly
function calculateVerificationStatus(idStatus: string, livenessStatus: string) {
  let trustScore = 0;
  let isVerified = false;
  let overallStatus = 'NOT_SUBMITTED';

  // Trust Score Rules per PRFAQ
  if (idStatus === 'APPROVED' && livenessStatus === 'APPROVED') {
    trustScore = 50;
    isVerified = true;
    overallStatus = 'APPROVED';
  } else if (idStatus === 'APPROVED' && livenessStatus !== 'APPROVED') {
    trustScore = 30;
  } else if (idStatus !== 'APPROVED' && livenessStatus === 'APPROVED') {
    trustScore = 20;
  } else {
    trustScore = 0;
  }

  // Overall Status Priority: REJECTED > RESUBMIT > PENDING > APPROVED > NOT_SUBMITTED
  const statuses = [idStatus, livenessStatus];
  if (statuses.includes('REJECTED')) overallStatus = 'REJECTED';
  else if (statuses.includes('RESUBMIT')) overallStatus = 'RESUBMIT';
  else if (statuses.includes('PENDING')) overallStatus = 'PENDING';
  else if (statuses.every(s => s === 'APPROVED')) overallStatus = 'APPROVED';

  return { trustScore, isVerified, verificationStatus: overallStatus };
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
        user: true
      },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // ALWAYS calculate derived fields from current statuses to prevent UI/DB sync issues
    const derived = calculateVerificationStatus(
      profile.idVerificationStatus, 
      profile.livenessVerificationStatus
    );

    // Return profile with calculated values (overrides DB if it was manually edited and fell out of sync)
    return NextResponse.json({
      ...profile,
      ...derived
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 401 });
    }

    const body = await request.json();
    console.log('Updating profile with:', body);

    // 1. Fetch current profile to know existing states
    const currentProfile = await prisma.talentProfile.findUnique({
      where: { email }
    });

    if (!currentProfile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // 2. Build update data dynamically
    const updateData: any = {};
    
    if (body.fullName !== undefined) updateData.fullName = body.fullName;
    if (body.bio !== undefined) updateData.bio = body.bio;
    if (body.hourlyRate !== undefined) updateData.hourlyRate = body.hourlyRate;
    if (body.availability !== undefined) updateData.availability = body.availability;
    if (body.linkedinUrl !== undefined) updateData.linkedinUrl = body.linkedinUrl;
    if (body.dribbbleUrl !== undefined) updateData.dribbbleUrl = body.dribbbleUrl;
    if (body.profilePhoto !== undefined) updateData.profilePhoto = body.profilePhoto;
    
    if (body.governmentIdUrl !== undefined) updateData.governmentIdUrl = body.governmentIdUrl;
    if (body.idVerificationStatus !== undefined) updateData.idVerificationStatus = body.idVerificationStatus;
    
    if (body.livenessCheckUrl !== undefined) updateData.livenessCheckUrl = body.livenessCheckUrl;
    if (body.livenessVerificationStatus !== undefined) updateData.livenessVerificationStatus = body.livenessVerificationStatus;

    // 3. Calculate derived fields based on NEW or EXISTING statuses
    const newIdStatus = body.idVerificationStatus !== undefined 
      ? body.idVerificationStatus 
      : currentProfile.idVerificationStatus;
      
    const newLivenessStatus = body.livenessVerificationStatus !== undefined 
      ? body.livenessVerificationStatus 
      : currentProfile.livenessVerificationStatus;

    const derived = calculateVerificationStatus(newIdStatus, newLivenessStatus);

    updateData.trustScore = derived.trustScore;
    updateData.isVerified = derived.isVerified;
    updateData.verificationStatus = derived.verificationStatus;

    // Set verifiedAt timestamp only when transitioning to verified
    if (derived.isVerified && !currentProfile.verifiedAt) {
      updateData.verifiedAt = new Date();
    }

    // 4. Update profile
    const updatedProfile = await prisma.talentProfile.update({
      where: { email },
      data: updateData,
      include: { 
        projects: true,
        user: true
      },
    });

    console.log('✅ Profile updated successfully:', updatedProfile.id);
    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}