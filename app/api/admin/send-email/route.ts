import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { recipients, subject, body } = await request.json();
    
    if (!recipients || recipients.length === 0) {
      return NextResponse.json({ error: 'No recipients provided' }, { status: 400 });
    }

    const emailPromises = recipients.map((recipient: any) =>
      resend.emails.send({
        // ✅ Use your already verified domain
        from: 'TaapHire Admin <noreply@support.taaphire.com>',
        to: [recipient.email],
        subject: subject || 'Message from TaapHire Admin',
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #111827; max-width: 600px;">
            <p>Hi ${recipient.name || 'there'},</p>
            <div style="margin: 20px 0; padding: 16px; background-color: #F3F4F6; border-radius: 8px;">
              ${body.replace(/\n/g, '<br>')}
            </div>
            <p style="color: #6B7280; font-size: 14px; margin-top: 24px;">
              Best regards,<br>
              <strong>The TaapHire Team</strong>
            </p>
          </div>
        `,
      })
    );
    
    const results = await Promise.all(emailPromises);
    
    // Check if any emails failed to send
    const failed = results.filter(r => r.error);
    if (failed.length > 0) {
      console.error('Some emails failed to send:', failed);
    }

    return NextResponse.json({ 
      success: true, 
      message: `Successfully sent to ${recipients.length - failed.length} recipient(s)` 
    });
  } catch (error) {
    console.error('Email error:', error);
    return NextResponse.json({ error: 'Failed to send emails' }, { status: 500 });
  }
}