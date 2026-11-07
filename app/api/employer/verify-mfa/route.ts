import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { employer: true }
    });
    
    if (!user || !user.employer) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 400 });
    }

    if (!user.mfaCode || !user.mfaCodeExpiry) {
      return NextResponse.json({ 
        error: 'No verification code found. Please request a new one.',
        hint: user.mfaEnabled ? 'Code may have expired or already been used' : 'MFA is not enabled for this account'
      }, { status: 400 });
    }

    const now = new Date();
    const expiryTime = new Date(user.mfaCodeExpiry);
    
    if (now > expiryTime) {
      await prisma.user.update({
        where: { id: user.id },
        data: { mfaCode: null, mfaCodeExpiry: null },
      });
      
      return NextResponse.json({ 
        error: 'Verification code has expired',
        hint: 'Codes are valid for 10 minutes. Please try logging in again.'
      }, { status: 400 });
    }

    const storedCode = String(user.mfaCode);
    const enteredCode = String(code).trim();

    if (storedCode !== enteredCode) {
      return NextResponse.json({ 
        error: 'Invalid verification code',
        hint: 'Please check the code and try again.'
      }, { status: 401 });
    }

    // Clear the used code
    await prisma.user.update({
      where: { id: user.id },
      data: { mfaCode: null, mfaCodeExpiry: null },
    });

    console.log('✅ Employer MFA verified successfully for:', email);

    const response = NextResponse.json({ 
      success: true,
      redirect: '/employer/dashboard',
      userId: user.id,
      email: user.email,
    });
    
    response.cookies.set('employer_auth', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('❌ Employer MFA verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}