import { NextResponse } from 'next/server';
import { gatewayRequest, registerDirectHandler } from '@/lib/server/gateway';
import { directCandidateSignup } from '@/lib/server/direct';
import { validateCandidateSignup } from '@/lib/contracts/validation';

registerDirectHandler('auth', 'candidate.signup', directCandidateSignup);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = validateCandidateSignup(body);
  if (!parsed.ok) return NextResponse.json({ error: 'Validation failed', details: parsed.errors }, { status: 400 });

  const result = await gatewayRequest({ resource: 'auth', action: 'candidate.signup', body: parsed.data });
  return NextResponse.json(result.data ?? { error: result.error }, { status: result.status });
}
