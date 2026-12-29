'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { Alert, Button, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';
import { safeLoginRedirect } from '@/lib/auth-redirect';

function EmployerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeLoginRedirect(searchParams.get('redirect'), '/employer/dashboard', '/employer');
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('Email and password are required.'); return; }
    setIsLoading(true);
    try {
      // Existing employer login endpoint (logic preserved) - direct endpoint because employer flow sets cookie server-side.
      const res = await fetch('/api/employer/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim().toLowerCase(), password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      if (data.requiresMfa || data.requiresMFA) setStep('mfa');
      else { router.push(redirect); router.refresh(); }
    } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Invalid credentials'); }
    finally { setIsLoading(false); }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(mfaCode)) { setError('Enter the 6-digit verification code.'); return; }
    setIsLoading(true);
    try {
      // /api/employer/verify-mfa expects { email, code }
      const res = await fetch('/api/employer/verify-mfa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim().toLowerCase(), code: mfaCode }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      router.push(redirect);
      router.refresh();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Invalid code'); }
    finally { setIsLoading(false); }
  };

  return (
    <AuthShell backHref="/" backLabel="Back to website">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Employer account</p>
        <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">{step === 'credentials' ? 'Sign in to your workspace' : 'Verify your login'}</h1>
        <p className="mt-3 text-sm leading-7 text-ink-muted">{step === 'credentials' ? 'Manage hiring, contracts, and payroll operations for your team.' : `Enter the 6-digit code sent to ${email}.`}</p>

        {error ? <div className="mt-6"><Alert tone="danger" title="Sign-in failed">{error}</Alert></div> : null}

        {step === 'credentials' ? (
          <form onSubmit={handleCredentialsSubmit} className="mt-6 space-y-5">
            <Input id="email" label="Work email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" required />
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-4">
                <label htmlFor="password" className="block text-sm font-medium text-ink">Password <span className="ml-1 text-danger-ink" aria-hidden="true">*</span></label>
                <Link href="/auth/forgot-password?from=employer" className="text-sm font-medium text-brand hover:text-brand-ink">Forgot password?</Link>
              </div>
              <div className="relative">
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface px-3.5 py-2.5 pr-12 text-sm text-ink placeholder:text-ink-subtle hover:border-ink-subtle" required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" loading={isLoading} className="w-full">Continue</Button>
          </form>
        ) : (
          <form onSubmit={handleMfaSubmit} className="mt-6 space-y-5">
            <Input id="mfaCode" label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={mfaCode} onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" className="text-center text-2xl tracking-[0.3em]" required />
            <Button type="submit" loading={isLoading} className="w-full">Verify and sign in</Button>
            <button type="button" onClick={() => { setStep('credentials'); setMfaCode(''); setError(''); }} className="w-full text-sm font-medium text-ink-muted hover:text-ink">Use a different account</button>
          </form>
        )}

        <p className="mt-8 text-sm text-ink-muted">Need an employer account? <Link href="/employer/signup" className="font-medium text-brand hover:text-brand-ink">Create one</Link></p>
      </div>
      <p className="mt-6 text-center text-sm text-ink-muted">Looking for work? <Link href="/auth/login" className="font-medium text-brand hover:text-brand-ink">Talent login</Link></p>
    </AuthShell>
  );
}

export default function EmployerLoginPage() {
  return <Suspense fallback={<div className="min-h-screen bg-surface" />}><EmployerLoginForm /></Suspense>;
}
