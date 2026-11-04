import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ 
        success: true, 
        message: 'If an account exists with this email, a new verification link has been sent.' 
      });
    }

    if (user.isVerified) {
      return NextResponse.json({ 
        error: 'This account is already verified. Please proceed to login.' 
      }, { status: 400 });
    }

    const newToken = crypto.randomUUID();

    await prisma.user.update({
      where: { id: user.id },
      data: { verificationToken: newToken },
    });

    await sendVerificationEmail(email, newToken);

    return NextResponse.json({ 
      success: true, 
      message: 'Verification link sent successfully!' 
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json({ error: 'Failed to send verification link' }, { status: 500 });
  }
}