import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured');
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const from = body?.from === 'employer' ? 'employer' : body?.from === 'talent' ? 'talent' : undefined;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        employer: { select: { id: true } },
        talentProfile: { select: { id: true } },
      },
    });

    // Security best practice: Always return success even if email doesn't exist
    if (!user) {
      console.log('Password reset requested for non-existent email:', email);
      return NextResponse.json({ success: true });
    }

    const audience = from ?? (user.employer && !user.talentProfile ? 'employer' : 'talent');
    const loginUrl = audience === 'employer' ? '/employer/login' : '/auth/login';

    // Generate secure reset token
    const resetToken = crypto.randomUUID();
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: expires,
      },
    });

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
    const resetUrl = `${baseUrl}/auth/reset-password?token=${encodeURIComponent(resetToken)}&from=${audience}`;

    // Send reset email
    const emailResponse = await getResend().emails.send({
      from: 'TaapHire <noreply@support.taaphire.com>',
      replyTo: 'admin@taaphire.com', // Optional: Replies go to your admin inbox
      to: email,
      subject: 'Reset your TaapHire password',
      html: `
        <h2>Reset Your Password</h2>

        <p>Hello,</p>

        <p>We received a request to reset the password for your TaapHire ${audience === 'employer' ? 'employer' : 'talent'} account.</p>

        <p>
          <a
            href="${resetUrl}"
            style="
              background-color:#0D9488;
              color:#ffffff;
              padding:12px 24px;
              text-decoration:none;
              border-radius:6px;
              display:inline-block;
              font-weight:600;
            "
          >
            Reset Password
          </a>
        </p>

        <p>After resetting, you can return to ${loginUrl === '/employer/login' ? 'employer' : 'talent'} login.</p>

        <p>This password reset link will expire in <strong>1 hour</strong>.</p>

        <p>If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>

        <hr style="margin:32px 0;" />

        <p style="font-size:12px;color:#666;">
          This is an automated email from TaapHire. Please do not reply directly to this email.
        </p>
      `,
    });

    // Always return success even if a provider rejects the address, so responses
    // never reveal whether an account exists for the submitted email.
    if (emailResponse.error) {
      console.error('Resend reset email error:', emailResponse.error);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Forgot password error:', error);

    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
