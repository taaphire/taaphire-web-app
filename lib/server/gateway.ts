/**
 * Server-only API gateway.
 * Tries Go backend (raw JSON + JWT) first; falls back to direct Prisma handlers when backend is unavailable.
 * Fallback is explicit via DATA_FALLBACK env and only for configured resources/actions.
 *
 * This is a migration shim: do not add new business logic here; put it in Go or direct handlers.
 */
import { generateToken, toBearerToken, type JwtRole } from '@/lib/jwt';

export type GatewayResource =
  | 'auth'
  | 'candidate'
  | 'employer'
  | 'company'
  | 'job'
  | 'contract'
  | 'payment';

export type GatewayAction =
  | 'login'
  | 'mfa.verify'
  | 'candidate.signup'
  | 'employer.signup'
  | 'forgot-password'
  | 'reset-password';

export interface GatewayRequest<TBody = unknown> {
  resource: GatewayResource;
  action: GatewayAction;
  body: TBody;
  /** When calling backend, optionally mint/sign a service/user token. */
  auth?: { sub: string; email: string; role: JwtRole; username?: string } | { bearer: string };
}

export interface GatewayResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
  source: 'backend' | 'direct-db' | 'none';
}

const BACKEND_URL = process.env.BACKEND_URL?.replace(/\/$/, '') || '';
const TIMEOUT_MS = Number(process.env.BACKEND_TIMEOUT_MS || 5000);
const FALLBACK = (process.env.DATA_FALLBACK || 'direct-db') as 'direct-db' | 'none';

function backendPath(resource: GatewayResource, action: GatewayAction): string {
  const map: Record<string, string> = {
    'auth:login': '/api/auth/login',
    'auth:mfa.verify': '/api/auth/mfa/verify',
    'auth:candidate.signup': '/api/auth/candidate/signup',
    'auth:employer.signup': '/api/auth/employer/signup',
    'auth:forgot-password': '/api/auth/forgot-password',
    'auth:reset-password': '/api/auth/reset-password',
  };
  return map[`${resource}:${action}`] || `/api/${resource}/${action.replace('.', '/')}`;
}

async function callBackend<T>(req: GatewayRequest): Promise<GatewayResult<T>> {
  if (!BACKEND_URL) return { ok: false, status: 503, error: 'BACKEND_URL not configured', source: 'none' };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (req.auth && 'bearer' in req.auth) headers.Authorization = toBearerToken(req.auth.bearer);
    else if (req.auth) headers.Authorization = toBearerToken(generateToken(req.auth));

    const res = await fetch(`${BACKEND_URL}${backendPath(req.resource, req.action)}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(req.body ?? {}),
      signal: controller.signal,
      cache: 'no-store',
    });
    const text = await res.text();
    let data: any = undefined;
    try { data = text ? JSON.parse(text) : undefined; } catch { data = { raw: text }; }
    if (!res.ok) return { ok: false, status: res.status, error: data?.error || data?.message || `Backend error ${res.status}`, data, source: 'backend' };
    return { ok: true, status: res.status, data: data as T, source: 'backend' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Backend unavailable';
    return { ok: false, status: 503, error: msg, source: 'backend' };
  } finally {
    clearTimeout(timer);
  }
}

// ---- Direct DB fallback handlers (server-only). ----
// Minimal: delegate to existing Next API logic by calling Prisma directly would duplicate logic.
// Instead we expose a hook for per-action direct handlers to be registered.
type DirectHandler = (body: any) => Promise<GatewayResult<any>>;
const directHandlers = new Map<string, DirectHandler>();

export function registerDirectHandler(resource: GatewayResource, action: GatewayAction, handler: DirectHandler) {
  directHandlers.set(`${resource}:${action}`, handler);
}

export async function gatewayRequest<T = unknown>(req: GatewayRequest): Promise<GatewayResult<T>> {
  const backend = await callBackend<T>(req);
  if (backend.ok) return backend;

  const canFallback =
    FALLBACK === 'direct-db' &&
    (backend.status === 503 || backend.status === 502 || backend.status === 504 || backend.source === 'none');

  if (!canFallback) return backend;

  const handler = directHandlers.get(`${req.resource}:${req.action}`);
  if (!handler) {
    return {
      ok: false,
      status: 501,
      error: `Backend unavailable and no direct fallback registered for ${req.resource}:${req.action}`,
      source: 'none',
    };
  }

  const direct = await handler(req.body);
  return { ...direct, source: 'direct-db' };
}
