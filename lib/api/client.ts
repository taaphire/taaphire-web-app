export type ApiResult<T = any> = { ok: boolean; status: number; data?: T; error?: string; source?: string };

async function post<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
  const text = await res.text();
  let data: any = undefined;
  try { data = text ? JSON.parse(text) : undefined; } catch { data = undefined; }
  if (!res.ok) {
    return { ok: false, status: res.status, error: data?.error || data?.message || 'Request failed', data };
  }
  return { ok: true, status: res.status, data: data as T };
}

export const api = {
  auth: {
    login: (body: { identifier: string; password: string }) => post('/api/gateway/auth/login', body),
    verifyMfa: (body: { email: string; mfaCode: string }) => post('/api/gateway/auth/mfa-verify', body),
    candidateSignup: (body: Record<string, unknown>) => post('/api/gateway/auth/candidate-signup', body),
    employerSignup: (body: Record<string, unknown>) => post('/api/gateway/auth/employer-signup', body),
  },
};
