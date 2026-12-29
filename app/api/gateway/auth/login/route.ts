import { NextResponse } from 'next/server';
import { gatewayRequest, registerDirectHandler } from '@/lib/server/gateway';
import { directLogin } from '@/lib/server/direct';
import { validateLogin } from '@/lib/contracts/validation';

registerDirectHandler('auth', 'login', directLogin);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = validateLogin(body);
  if (!parsed.ok) return NextResponse.json({ error: 'Validation failed', details: parsed.errors }, { status: 400 });

  const result = await gatewayRequest({ resource: 'auth', action: 'login', body: parsed.data });
  return NextResponse.json(result.data ?? { error: result.error }, { status: result.status });
}
