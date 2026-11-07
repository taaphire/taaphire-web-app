import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // ✅ Use the shared singleton to prevent connection drops
import { hashPassword } from '@/lib/auth';
import { sendVerificationEmail } from '@/lib/email';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { username, password, email, attribution } = await request.json();

    if (!username || !password || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or username already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    
    // Generate a secure random token for email verification
    const verificationToken = crypto.randomUUID();

    // ✅ 1. Use undefined instead of null, or conditionally spread it below
    const dbAttribution = attribution ? {
      source: attribution.utm_source || 'unknown',
      medium: attribution.utm_medium || 'unknown',
      campaign: attribution.utm_campaign || 'unknown',
      landingUrl: attribution.landingUrl || '',
      referrer: attribution.ref || null,
      timestamp: attribution.timestamp || new Date().toISOString()
    } : undefined;

    // Create user with isVerified: false
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        isVerified: false,
        verificationToken, 
        referralSource: attribution?.ref || 'organic',
        // ✅ 2. Conditionally include utmData only if it exists
        ...(dbAttribution && { utmData: dbAttribution }),
      },
    });

    // Link to existing TalentProfile (wrapped in try/catch in case it doesn't exist yet)
    try {
      await prisma.talentProfile.update({
        where: { email },
        data: { userId: user.id },
      });
    } catch (profileError) {
      console.log('No existing talent profile to link, which is fine.');
    }

    // Send verification email
    await sendVerificationEmail(email, verificationToken);

    return NextResponse.json(
      {
        success: true,
        userId: user.id,
        email: user.email,
        username: user.username,
        message: 'Account created successfully. Please check your email to verify your account.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Failed to register user' }, { status: 500 });
  }
}