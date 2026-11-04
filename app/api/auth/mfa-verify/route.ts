import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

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

    const user = await prisma.user.findUnique({
      where: { email },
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
        { error: 'Invalid or expired MFA code' },
        { status: 401 }
      );
    }

    // Clear MFA secret after successful verification
    await prisma.user.update({
      where: { id: user.id },
      data: { mfaSecret: null },
    });

    const sessionData = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    // ✅ Create the response object
    const response = NextResponse.json({
      success: true,
      session: sessionData,
      message: 'Login successful',
    });

    // ✅ Explicitly set the HTTP-only cookie on the response
    response.cookies.set('talent_auth', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('MFA verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify MFA' },
      { status: 500 }
    );
  }
}