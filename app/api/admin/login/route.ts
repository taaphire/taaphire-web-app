import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // If MFA is enabled, generate a 6-digit code and email it
    if (admin.mfaEnabled) {
      const mfaCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await prisma.admin.update({
        where: { id: admin.id },
        data: { mfaCode, mfaCodeExpiry: expiry },
      });

      await resend.emails.send({
        from: 'TaapHire Admin <noreply@support.taaphire.com>',
        to: [admin.email],
        subject: 'Your Admin Verification Code',
        html: `<p>Your verification code is: <strong>${mfaCode}</strong></p><p>This code expires in 10 minutes.</p>`,
      });

      return NextResponse.json({ requiresMfa: true, email: admin.email });
    }

    // No MFA: Log in directly
    const response = NextResponse.json({ success: true });
    response.cookies.set('admin_auth', admin.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}