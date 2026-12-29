import { Resend } from 'resend';

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured');
  return new Resend(apiKey);
}

export async function sendVerificationEmail(email: string, token: string) {
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/verify?token=${token}`;

  const { data, error } = await getResend().emails.send({
    from: 'TaapHire <noreply@support.taaphire.com>',
    replyTo: 'admin@taaphire.com',
    to: email,
    subject: 'Verify your TaapHire account',
    html: `
      <h2>Welcome to TaapHire!</h2>
      <p>Click the button below to verify your email address and activate your account.</p>

      <p>
        <a href="${verifyUrl}"
          style="background:#0D9488;color:#fff;padding:12px 24px;
          text-decoration:none;border-radius:6px;display:inline-block;">
          Verify Email
        </a>
      </p>

      <p style="margin-top:20px;font-size:12px;color:#666;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>

      <p style="font-size:12px;color:#666;">
        ${verifyUrl}
      </p>
    `,
  });

  if (error) {
    console.error('[Resend Verification Error]:', error);
    throw new Error(error.message);
  }

  console.log('Verification email sent:', data?.id);
}

export async function send2FAEmail(email: string, code: string) {
  const { data, error } = await getResend().emails.send({
    from: 'TaapHire <noreply@support.taaphire.com>',
    replyTo: 'admin@taaphire.com',
    to: email,
    subject: 'Your TaapHire Login Code',
    html: `
      <h2>Your Login Verification Code</h2>

      <p>
        Use the following 6-digit verification code to complete your login.
        This code expires in <strong>10 minutes</strong>.
      </p>

      <div style="text-align:center;margin:30px 0;">
        <span style="
          display:inline-block;
          font-size:36px;
          font-weight:bold;
          letter-spacing:8px;
          color:#0D9488;
          padding:16px 24px;
          border:2px solid #0D9488;
          border-radius:8px;">
          ${code}
        </span>
      </div>

      <p style="font-size:12px;color:#666;">
        If you did not request this code, please ignore this email.
      </p>
    `,
  });

  if (error) {
    console.error('[Resend MFA Error]:', error);
    throw new Error(error.message);
  }

  console.log('MFA email sent:', data?.id);
}

// ✅ NEW: Send Match Notification Email
export async function sendMatchEmail({
  to,
  name,
  matchType,
  otherPartyName,
  jobTitle,
}: {
  to: string;
  name: string;
  matchType: 'talent' | 'employer';
  otherPartyName: string;
  jobTitle?: string;
}) {
  const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/${matchType === 'talent' ? 'talent' : 'employer'}/dashboard`;

  const { data, error } = await getResend().emails.send({
    from: 'TaapHire <noreply@support.taaphire.com>',
    replyTo: 'admin@taaphire.com',
    to: to,
    subject: `🎉 It's a Match on TaapHire!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h2 style="color: #0D9488;">🎉 It's a Match!</h2>
        <p>Hi ${name},</p>
        <p>Great news! You and <strong>${otherPartyName}</strong> have mutually expressed interest.</p>
        ${jobTitle ? `<p><strong>Role:</strong> ${jobTitle}</p>` : ''}
        <p>You can now start messaging each other and move forward with the hiring process.</p>
        
        <p style="margin: 30px 0;">
          <a href="${dashboardUrl}"
            style="background:#0D9488;color:#fff;padding:12px 24px;
            text-decoration:none;border-radius:6px;display:inline-block; font-weight: bold;">
            Go to Dashboard
          </a>
        </p>

        <p style="margin-top:20px;font-size:12px;color:#666;">
          Happy hiring!<br/>
          The TaapHire Team
        </p>
      </div>
    `,
  });

  if (error) {
    // We log the error but DO NOT throw it, so the match still succeeds in the database 
    // even if the email provider has a temporary hiccup.
    console.error('[Resend Match Email Error]:', error);
    console.warn('Match email failed to send, but match was created in DB.');
  } else {
    console.log('Match email sent successfully:', data?.id);
  }
}