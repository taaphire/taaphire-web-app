import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { verifyPassword } from '@/lib/auth'; 
import { send2FAEmail } from '@/lib/email';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    // ✅ Changed from 'email' to 'identifier'
    const { identifier, password } = await request.json();

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Email/Username and password are required' }, { status: 400 });
    }

    // ✅ Find user by EITHER email OR username
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier },
        ],
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid email/username or password' }, { status: 401 });
    }

    // Verify password
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email/username or password' }, { status: 401 });
    }

  if (!user.isVerified) {
      return NextResponse.json({ 
        error: 'Please verify your email first. Check your inbox for the verification link we sent you.' 
      }, { status: 403 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save OTP to user temporarily in the mfaSecret field
    await prisma.user.update({
      where: { id: user.id },
      data: {
        mfaSecret: otp, 
        lastLoginAt: new Date(),
      },
    });

    // ✅ Send OTP to the user's actual email (in case they logged in with username)
    await send2FAEmail(user.email, otp);

    return NextResponse.json({
      success: true,
      requiresMFA: true,
      email: user.email, // ✅ Return actual email for the frontend MFA step
      message: 'Verification code sent to your email',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Failed to process login' }, { status: 500 });
  }
}