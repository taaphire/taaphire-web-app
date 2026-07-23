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
      include: {
        talentProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Verify MFA code
    if (user.mfaSecret !== mfaCode) {
      return NextResponse.json(
        { error: 'Invalid MFA code' },
        { status: 401 }
      );
    }

    // Clear MFA secret
    await prisma.user.update({
      where: { id: user.id },
      data: {
        mfaSecret: null,
        lastLoginAt: new Date(),
      },
    });

    // Create session
    const session = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    // In a real app, you'd use HTTP-only cookies or secure session storage
    // For now, we'll return the session data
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