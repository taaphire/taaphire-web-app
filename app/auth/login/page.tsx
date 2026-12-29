'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { Alert, Button, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';
import { api } from '@/lib/api/client';
import { validateLogin, validateMfa } from '@/lib/contracts/validation';
import { safeLoginRedirect } from '@/lib/auth-redirect';

type LoginResponse = {
  requiresMFA?: boolean;
  requiresMfa?: boolean;
  requires_mfa?: boolean;
  email?: string;
  session?: { userId?: string; email?: string; username?: string };
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeLoginRedirect(searchParams.get('redirect'), '/talent/dashboard', '/talent');
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [identifier, setIdentifier] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = validateLogin({ identifier, password });
    if (!parsed.ok) { setFieldErrors(parsed.errors); return; }
    setFieldErrors({});
    setIsLoading(true);
    try {
      const result = await api.auth.login(parsed.data);
      if (!result.ok) throw new Error(result.error || 'Login failed');
      const data = result.data as LoginResponse | undefined;
      const requiresMfa = Boolean(data?.requiresMFA ?? data?.requiresMfa ?? data?.requires_mfa);
      if (requiresMfa) {
        setUserEmail(data?.email || (identifier.includes('@') ? identifier.trim().toLowerCase() : ''));
        setStep('mfa');
      } else {
        if (data?.session) {
          if (data.session.email) localStorage.setItem('taaphire_user_email', data.session.email);
          localStorage.setItem('taaphire_session', JSON.stringify(data.session));
        }
        router.push(redirectTo);
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMFASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = validateMfa({ email: userEmail, mfaCode });
    if (!parsed.ok) { setFieldErrors(parsed.errors); return; }
    setFieldErrors({});
    setIsLoading(true);
    try {
      const result = await api.auth.verifyMfa(parsed.data);
      if (!result.ok) throw new Error(result.error || 'MFA verification failed');
      const data = result.data as LoginResponse | undefined;
      if (data?.session?.email) {
        localStorage.setItem('taaphire_user_email', data.session.email);
        localStorage.setItem('taaphire_session', JSON.stringify(data.session));
      }
      router.push(redirectTo);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell backHref="/" backLabel="Back to website">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Talent account</p>
        <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">
          {step === 'credentials' ? 'Welcome back' : 'Verify your login'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-ink-muted">
          {step === 'credentials'
            ? 'Log in to manage your profile, opportunities, and applications.'
            : `Enter the 6-digit code sent to ${userEmail}.`}
        </p>

        {error ? <div className="mt-6"><Alert tone="danger" title="Could not sign in">{error}</Alert></div> : null}

        {step === 'credentials' ? (
          <form onSubmit={handleCredentialsSubmit} className="mt-6 space-y-5">
            <Input id="identifier" name="identifier" label="Email or username" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com" error={fieldErrors.identifier} required />
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-4">
                <label htmlFor="password" className="block text-sm font-medium text-ink">Password <span className="ml-1 text-danger-ink" aria-hidden="true">*</span></label>
                <Link href="/auth/forgot-password" className="text-sm font-medium text-brand hover:text-brand-ink">Forgot password?</Link>
              </div>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" aria-invalid={!!fieldErrors.password} className={`min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 pr-12 text-sm text-ink placeholder:text-ink-subtle ${fieldErrors.password ? 'border-danger' : 'border-line-strong hover:border-ink-subtle'}`} required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {fieldErrors.password ? <p className="mt-1.5 text-xs text-danger-ink">{fieldErrors.password}</p> : null}
            </div>
            <Button type="submit" loading={isLoading} className="w-full">Continue</Button>
          </form>
        ) : (
          <form onSubmit={handleMFASubmit} className="mt-6 space-y-5">
            <Input id="mfaCode" name="mfaCode" label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={mfaCode} onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" error={fieldErrors.mfaCode} className="text-center text-2xl tracking-[0.3em]" required />
            <Button type="submit" loading={isLoading} className="w-full">Verify and sign in</Button>
            <button type="button" onClick={() => { setStep('credentials'); setMfaCode(''); setError(''); setFieldErrors({}); }} className="w-full text-sm font-medium text-ink-muted hover:text-ink">Use a different account</button>
          </form>
        )}

        <p className="mt-8 text-sm text-ink-muted">
          New to TaapHire? <Link href="/talent/signup" className="font-medium text-brand hover:text-brand-ink">Create a talent profile</Link>
        </p>
      </div>
      <p className="mt-6 text-center text-sm text-ink-muted">Hiring instead? <Link href="/employer/login" className="font-medium text-brand hover:text-brand-ink">Employer login</Link></p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <LoginForm />
    </Suspense>
  );
}
