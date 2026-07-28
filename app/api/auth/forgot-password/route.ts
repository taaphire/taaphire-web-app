import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { Resend } from 'resend';
import crypto from 'crypto';

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Security best practice: Always return success even if email doesn't exist
    if (!user) {
      console.log('Password reset requested for non-existent email:', email);
      return NextResponse.json({ success: true });
    }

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

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${resetToken}`;

    console.log('Attempting to send reset email to:', email);

    // Send reset email
    const emailResponse = await resend.emails.send({
      from: 'TaapHire <noreply@support.taaphire.com>',
      replyTo: 'admin@taaphire.com', // Optional: Replies go to your admin inbox
      to: email,
      subject: 'Reset your TaapHire password',
      html: `
        <h2>Reset Your Password</h2>

        <p>Hello,</p>

        <p>We received a request to reset the password for your TaapHire account.</p>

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

        <p>This password reset link will expire in <strong>1 hour</strong>.</p>

        <p>If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>

        <hr style="margin:32px 0;" />

        <p style="font-size:12px;color:#666;">
          This is an automated email from TaapHire. Please do not reply directly to this email.
        </p>
      `,
    });

    console.log('Resend API Response:', emailResponse);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Forgot password error:', error);

    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}