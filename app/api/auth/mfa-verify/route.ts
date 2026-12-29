import { NextResponse } from 'next/server';
import { verifyTalentOtp } from '@/lib/server/talent-otp';

export async function POST(request: Request) {
  try {
    const { email, mfaCode } = await request.json();

    if (!email || !mfaCode) {
      return NextResponse.json(
        { error: 'Email and MFA code are required' },
        { status: 400 }
      );
    }

    const result = await verifyTalentOtp(String(email), String(mfaCode));
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const { user } = result;
    const sessionData = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    const response = NextResponse.json({
      success: true,
      session: sessionData,
      message: 'Login successful',
    });

    response.cookies.set('talent_auth', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('MFA verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify MFA' },
      { status: 500 }
    );
  }
}
