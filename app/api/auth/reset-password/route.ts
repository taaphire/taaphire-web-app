import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = typeof body?.token === 'string' ? body.token.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const from = body?.from === 'employer' ? 'employer' : body?.from === 'talent' ? 'talent' : undefined;

    if (!token || !password) {
      return NextResponse.json({ error: 'Token and password are required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    // Find user with valid reset token
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: {
          gt: new Date(), // Token must not be expired
        },
      },
      include: {
        employer: { select: { id: true } },
        talentProfile: { select: { id: true } },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    // Hash new password
    const passwordHash = await hashPassword(password);
    const now = new Date();

    // Consume token atomically and invalidate any outstanding login codes
    const updated = await prisma.user.updateMany({
      where: {
        id: user.id,
        resetPasswordToken: token,
        resetPasswordExpires: { gt: now },
      },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null,
        twoFactorToken: null,
        twoFactorExpires: null,
        mfaCode: null,
        mfaCodeExpiry: null,
        mfaSecret: null,
      },
    });

    if (updated.count !== 1) {
      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    const audience = from ?? (user.employer && !user.talentProfile ? 'employer' : 'talent');
    const loginUrl = audience === 'employer' ? '/employer/login' : '/auth/login';

    return NextResponse.json({ success: true, message: 'Password reset successful', loginUrl });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
