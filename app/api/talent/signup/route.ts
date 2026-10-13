import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // ✅ Use shared singleton
import { hashPassword } from '@/lib/auth';
import { sendVerificationEmail } from '@/lib/email'; // ✅ Use your working email utility
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('📥 API: Received talent signup for:', body.email);

    const { 
      email, 
      username, 
      password, 
      phone, 
      countryCode, 
      fullName, 
      portfolioUrl,
      attribution 
    } = body;

    // 1. Basic validation
    if (!email || !username || !password || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 2. Check for existing user (matches your auth/register logic)
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
      }
      return NextResponse.json({ error: 'This username is already taken' }, { status: 409 });
    }

    // 3. Hash password and generate token (using your proven utilities)
    const passwordHash = await hashPassword(password);
    const verificationToken = crypto.randomUUID();

    // 4. Check if they came from the waitlist
    const existingWaitlist = await prisma.waitlist.findUnique({ 
      where: { email } 
    });

    // 5. Create User and TalentProfile atomically
        // 5. Create User and TalentProfile atomically
    const result = await prisma.$transaction(async (tx) => {
      // Create User
      const user = await tx.user.create({
        data: {
          email,
          username,
          passwordHash,
          isVerified: false, // User email verification is still pending
          verificationToken,
          referralSource: existingWaitlist ? 'waitlist' : (attribution?.ref || 'organic'),
        },
      });

      // Create linked TalentProfile
      const profile = await tx.talentProfile.create({
        data: {
          userId: user.id,
          email,
          phone,
          countryCode,
          fullName,
          portfolioUrl,
          profileLevel: 'REGISTERED',
          completionStep: 1,
          completionPercentage: 25,
          skills: existingWaitlist?.skills || [],
          
          // ✅ AUTO-VERIFY PROFILE IMMEDIATELY ON SIGNUP
          isVerified: true,
          verificationStatus: 'APPROVED',
          // idVerificationStatus: 'APPROVED',
          // livenessVerificationStatus: 'APPROVED',
          trustScore: 50, // Base trust score for verified profile
          // idVerificationScore: 50,
          workHistoryScore: 0,
        },
      });

      // Link waitlist to the new profile if it exists
      if (existingWaitlist) {
        await tx.waitlist.update({
          where: { email },
          data: { talentProfileId: profile.id },
        });
      }

      return { user, profile };
    });
    
    // 6. ✅ Send verification email using your WORKING utility
    await sendVerificationEmail(email, verificationToken);
    console.log('📧 API: Verification email triggered via sendVerificationEmail for:', email);

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully. Please check your email to verify your account.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('❌ Talent signup error:', error);
    return NextResponse.json({ error: 'Failed to register user' }, { status: 500 });
  }
}