import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    console.log('🔐 MFA Verification attempt:', { 
      email, 
      codeLength: code?.length,
      timestamp: new Date().toISOString()
    });

    const admin = await prisma.admin.findUnique({ 
      where: { email },
      select: {
        id: true,
        email: true,
        mfaCode: true,
        mfaCodeExpiry: true,
        mfaEnabled: true
      }
    });

    if (!admin) {
      console.error(' Admin not found:', email);
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 400 });
    }

    if (!admin.mfaCode || !admin.mfaCodeExpiry) {
      console.error('❌ No MFA code found or already used. MFA enabled:', admin.mfaEnabled);
      return NextResponse.json({ 
        error: 'No verification code found. Please request a new one.',
        hint: admin.mfaEnabled ? 'Code may have expired or already been used' : 'MFA is not enabled for this account'
      }, { status: 400 });
    }

    const now = new Date();
    const expiryTime = new Date(admin.mfaCodeExpiry);
    
    if (now > expiryTime) {
      await prisma.admin.update({
        where: { id: admin.id },
        data: { mfaCode: null, mfaCodeExpiry: null },
      });
      
      return NextResponse.json({ 
        error: 'Verification code has expired',
        hint: 'Codes are valid for 10 minutes. Please try logging in again.'
      }, { status: 400 });
    }

    const storedCode = String(admin.mfaCode);
    const enteredCode = String(code).trim();

    if (storedCode !== enteredCode) {
      return NextResponse.json({ 
        error: 'Invalid verification code',
        hint: 'Please check the code and try again.'
      }, { status: 401 });
    }

    // Clear the used code
    await prisma.admin.update({
      where: { id: admin.id },
      data: { mfaCode: null, mfaCodeExpiry: null },
    });

    console.log('✅ MFA verified successfully for:', email);

    const response = NextResponse.json({ 
      success: true,
      redirect: '/admin' // Default redirect
    });
    
    response.cookies.set('admin_auth', admin.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/', // ✅ IMPORTANT: Must be root path
    });

    return response;
  } catch (error) {
    console.error('❌ MFA verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}