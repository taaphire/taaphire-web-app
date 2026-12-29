import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { Resend } from 'resend';

const prisma = new PrismaClient();

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured');
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Find user by email
    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { employer: true }
    });
    
    if (!user || !user.employer) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // If MFA is enabled, generate a 6-digit code and email it
    if (user.mfaEnabled) {
      const mfaCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await prisma.user.update({
        where: { id: user.id },
        data: { 
          mfaCode, 
          mfaCodeExpiry: expiry,
          lastLoginAt: new Date()
        },
      });

      await getResend().emails.send({
        from: 'TaapHire Employer <noreply@support.taaphire.com>',
        to: [user.email],
        subject: 'Your Employer Portal Verification Code',
        html: `<div style="font-family: sans-serif; line-height: 1.6;">
          <h2 style="color: #0D9488;">Employer Portal Verification</h2>
          <p>Your verification code is: <strong style="font-size: 24px; letter-spacing: 4px;">${mfaCode}</strong></p>
          <p>This code expires in 10 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
        </div>`,
      });

      return NextResponse.json({ requiresMfa: true, email: user.email });
    }

    // No MFA: Log in directly (shouldn't happen since we enable MFA by default)
    const response = NextResponse.json({ success: true });
    response.cookies.set('employer_auth', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Employer login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}