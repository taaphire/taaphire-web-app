import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { setUserSession } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { email, mfaCode } = await request.json();

    if (!email || !mfaCode) {
      return NextResponse.json(
        { error: 'Email and MFA code are required' },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Verify MFA code (check if it matches the generated OTP)
    if (user.mfaSecret !== mfaCode) {
      return NextResponse.json(
        { error: 'Invalid or expired MFA code' },
        { status: 401 }
      );
    }

    // Clear MFA secret (the OTP) after successful verification
    await prisma.user.update({
      where: { id: user.id },
      data: {
        mfaSecret: null,
      },
    });

    // Create session
    const session = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    // Set the session (ensure this sets cookies or localStorage as per your app's design)
    setUserSession(session);

    return NextResponse.json({
      success: true,
      session,
      message: 'Login successful',
    });
  } catch (error) {
    console.error('MFA verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify MFA' },
      { status: 500 }
    );
  }
}