import { NextResponse } from 'next/server';
import { gatewayRequest, registerDirectHandler } from '@/lib/server/gateway';
import { directMfaVerify } from '@/lib/server/direct';
import { validateMfa } from '@/lib/contracts/validation';

registerDirectHandler('auth', 'mfa.verify', directMfaVerify);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = validateMfa(body);
  if (!parsed.ok) return NextResponse.json({ error: 'Validation failed', details: parsed.errors }, { status: 400 });

  const result = await gatewayRequest({ resource: 'auth', action: 'mfa.verify', body: parsed.data });
  const res = NextResponse.json(result.data ?? { error: result.error }, { status: result.status });

  // Preserve existing cookie behavior for direct fallback/current frontend flows.
  if (result.ok && result.source === 'direct-db') {
    const session = (result.data as any)?.session;
    if (session?.userId) {
      res.cookies.set('talent_auth', session.userId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
    }
  }
  return res;
}
