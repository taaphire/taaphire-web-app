import crypto from 'crypto';

/**
 * Minimal HS256 JWT utility for TaapHire (frontend/Node side).
 * Designed to match a Go backend that verifies the same claims/secret.
 *
 * Env (optional):
 * - JWT_SECRET
 * - JWT_ISSUER
 * - JWT_AUDIENCE
 * - JWT_EXPIRES_IN_SECONDS
 */

export type JwtRole = 'talent' | 'employer' | 'admin' | 'blog_admin';

export interface JwtClaims {
  sub: string; // user id
  email: string;
  role: JwtRole;
  username?: string;
  iss: string;
  aud: string;
  iat: number; // unix seconds
  exp: number; // unix seconds
  jti: string;
  [key: string]: unknown;
}

export interface JwtConfig {
  secret: string;
  issuer: string;
  audience: string;
  expiresInSeconds: number;
}

export interface GenerateTokenInput {
  sub: string;
  email: string;
  role: JwtRole;
  username?: string;
  expiresInSeconds?: number;
  extra?: Record<string, unknown>;
}

export interface VerifyResult {
  valid: boolean;
  claims?: JwtClaims;
  error?: string;
}

const DEFAULT_CONFIG: JwtConfig = {
  secret: process.env.JWT_SECRET || 'CHANGE_ME_IN_ENV_DEV_ONLY',
  issuer: process.env.JWT_ISSUER || 'taaphire-web',
  audience: process.env.JWT_AUDIENCE || 'taaphire-go-api',
  expiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS || 60 * 60 * 24 * 7), // 7 days
};

function base64UrlEncode(input: Buffer | string): string {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(input: string): Buffer {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(b64, 'base64');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function getJwtConfig(overrides?: Partial<JwtConfig>): JwtConfig {
  return { ...DEFAULT_CONFIG, ...overrides };
}

export function generateToken(input: GenerateTokenInput, overrides?: Partial<JwtConfig>): string {
  if (!input.sub) throw new Error('sub (user id) is required');
  if (!input.email) throw new Error('email is required');
  if (!input.role) throw new Error('role is required');

  const config = getJwtConfig(overrides);
  if (!config.secret || config.secret === 'CHANGE_ME_IN_ENV_DEV_ONLY') {
    // Allow in dev draft usage, but make it obvious.
    console.warn('[jwt] Using default JWT secret. Set JWT_SECRET.');
  }

  const now = Math.floor(Date.now() / 1000);
  const exp = now + (input.expiresInSeconds ?? config.expiresInSeconds);

  const header = { alg: 'HS256', typ: 'JWT' as const };
  const claims: JwtClaims = {
    sub: input.sub,
    email: input.email,
    role: input.role,
    ...(input.username ? { username: input.username } : {}),
    iss: config.issuer,
    aud: config.audience,
    iat: now,
    exp,
    jti: crypto.randomUUID(),
    ...(input.extra || {}),
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(claims));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto.createHmac('sha256', config.secret).update(signingInput).digest();
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifyToken(token: string, overrides?: Partial<JwtConfig>): VerifyResult {
  try {
    const config = getJwtConfig(overrides);
    const parts = token.split('.');
    if (parts.length !== 3) return { valid: false, error: 'Malformed token' };

    const [encodedHeader, encodedPayload, encodedSig] = parts;
    const header = JSON.parse(base64UrlDecode(encodedHeader).toString('utf8')) as { alg?: string; typ?: string };
    if (header.alg !== 'HS256') return { valid: false, error: 'Unsupported alg' };

    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const expectedSig = base64UrlEncode(crypto.createHmac('sha256', config.secret).update(signingInput).digest());
    if (!timingSafeEqualStr(expectedSig, encodedSig)) return { valid: false, error: 'Invalid signature' };

    const claims = JSON.parse(base64UrlDecode(encodedPayload).toString('utf8')) as JwtClaims;
    const now = Math.floor(Date.now() / 1000);

    if (claims.iss !== config.issuer) return { valid: false, error: 'Invalid issuer', claims };
    // aud can be string; keep strict for this draft.
    if (claims.aud !== config.audience) return { valid: false, error: 'Invalid audience', claims };
    if (typeof claims.exp !== 'number' || now >= claims.exp) return { valid: false, error: 'Token expired', claims };
    if (typeof claims.sub !== 'string' || !claims.sub) return { valid: false, error: 'Missing sub', claims };
    if (typeof claims.email !== 'string' || !claims.email) return { valid: false, error: 'Missing email', claims };

    return { valid: true, claims };
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid token' };
  }
}

/** Convenience: Authorization header value */
export function toBearerToken(token: string): string {
  return `Bearer ${token}`;
}
