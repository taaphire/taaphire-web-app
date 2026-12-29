import { NextResponse } from 'next/server';
import { gatewayRequest, registerDirectHandler } from '@/lib/server/gateway';
import { directEmployerSignup } from '@/lib/server/direct';
import { validateEmployerSignup } from '@/lib/contracts/validation';

registerDirectHandler('auth', 'employer.signup', directEmployerSignup);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = validateEmployerSignup(body);
  if (!parsed.ok) return NextResponse.json({ error: 'Validation failed', details: parsed.errors }, { status: 400 });

  const result = await gatewayRequest({ resource: 'auth', action: 'employer.signup', body: parsed.data });
  return NextResponse.json(result.data ?? { error: result.error }, { status: result.status });
}
