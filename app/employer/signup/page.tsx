'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { Alert, Button, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';

const DRAFT_KEY = 'taaphire_employer_signup_draft';

type AccountDraft = { username: string; email: string; password: string };

function subscribeDraft(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

function getDraftSnapshot(): string | null {
  try { return sessionStorage.getItem(DRAFT_KEY); } catch { return null; }
}

function getServerDraftSnapshot(): string | null { return null; }

function parseDraft(raw: string | null): AccountDraft {
  if (!raw) return { username: '', email: '', password: '' };
  try {
    const parsed = JSON.parse(raw) as Partial<AccountDraft>;
    return {
      username: typeof parsed.username === 'string' ? parsed.username : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      password: typeof parsed.password === 'string' ? parsed.password : '',
    };
  } catch {
    return { username: '', email: '', password: '' };
  }
}

export default function EmployerSignupPage() {
  const router = useRouter();
  const rawDraft = useSyncExternalStore(subscribeDraft, getDraftSnapshot, getServerDraftSnapshot);
  const [edited, setEdited] = useState<AccountDraft | null>(null);
  const form = edited ?? parseDraft(rawDraft);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const set = (k: keyof AccountDraft, v: string) => {
    setEdited({ ...form, [k]: v });
    setFieldErrors((p) => ({ ...p, [k]: '' }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const errors: Record<string, string> = {};
    if (form.username.trim().length < 3) errors.username = 'Username must be at least 3 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'A valid work email is required.';
    if (form.password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }

    const draft: AccountDraft = {
      username: form.username.trim().toLowerCase(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    };
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // sessionStorage unavailable; step 2 will safely return here if no draft can be read
    }
    router.push('/employer/signup/company');
  };

  return (
    <AuthShell backHref="/signup" backLabel="Back" maxWidth="max-w-2xl">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Employer account</p>
        <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">Create your account</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">Start with your login details. You’ll add company information next.</p>

        {error ? <div className="mt-6"><Alert tone="danger" title="Could not continue">{error}</Alert></div> : null}

        <form onSubmit={submit} className="mt-8 space-y-5">
          <Input id="username" label="Username" value={form.username} onChange={(e) => set('username', e.target.value.replace(/\s+/g, '').toLowerCase())} placeholder="companyadmin" error={fieldErrors.username} required />
          <Input id="email" label="Work email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@company.com" error={fieldErrors.email} required />
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">Password <span className="ml-1 text-danger-ink" aria-hidden="true">*</span></label>
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="At least 8 characters" aria-invalid={!!fieldErrors.password} className={`min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 pr-12 text-sm text-ink placeholder:text-ink-subtle ${fieldErrors.password ? 'border-danger' : 'border-line-strong hover:border-ink-subtle'}`} required />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-ink-subtle">Use at least 8 characters.</p>
            {fieldErrors.password && <p className="mt-1.5 text-xs text-danger-ink">{fieldErrors.password}</p>}
          </div>

          <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-muted">Already have an account? <Link href="/employer/login" className="font-medium text-brand hover:text-brand-ink">Log in</Link></p>
            <Button type="submit">Continue</Button>
          </div>
        </form>
      </div>
    </AuthShell>
  );
}
