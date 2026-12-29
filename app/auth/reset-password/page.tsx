'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { Alert, Button } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const fromParam = searchParams.get('from');
  const isEmployerParam = fromParam === 'employer';
  const forgotHref = isEmployerParam ? '/auth/forgot-password?from=employer' : '/auth/forgot-password';

  const [resolvedLoginUrl, setResolvedLoginUrl] = useState<string | null>(null);
  const loginHref = resolvedLoginUrl ?? (isEmployerParam ? '/employer/login' : '/auth/login');
  const isEmployer = loginHref === '/employer/login';
  const otherLoginHref = isEmployer ? '/auth/login' : '/employer/login';
  const otherLoginLabel = isEmployer ? 'Talent login' : 'Employer login';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, from: fromParam === 'employer' ? 'employer' : fromParam === 'talent' ? 'talent' : undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to reset password');
      if (data?.loginUrl === '/employer/login' || data?.loginUrl === '/auth/login') {
        setResolvedLoginUrl(data.loginUrl);
      }
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reset password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthShell backHref={loginHref} backLabel="Back to login">
        <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v3m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.67 18h16.66a1 1 0 00.88-1.5l-7.5-13a1 1 0 00-1.74 0z" /></svg>
          </div>
          <h1 className="mt-5 text-2xl font-display font-bold text-ink">Invalid reset link</h1>
          <p className="mt-3 text-sm leading-7 text-ink-muted">This password reset link is missing or invalid. Request a new one to continue.</p>
          <div className="mt-8 space-y-4">
            <Link href={forgotHref} className="block"><Button className="w-full">Request new link</Button></Link>
            <Link href={otherLoginHref} className="block text-sm font-medium text-brand hover:text-brand-ink">{otherLoginLabel}</Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell backHref={loginHref} backLabel="Back to login">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        {success ? (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h1 className="mt-5 text-2xl font-display font-bold text-ink">Password reset</h1>
            <p className="mt-3 text-sm leading-7 text-ink-muted">Your password has been updated. You can now sign in with your new password.</p>
            <div className="mt-8 space-y-4">
              <Link href={loginHref} className="block"><Button className="w-full">{isEmployer ? 'Go to employer login' : 'Go to talent login'}</Button></Link>
              <Link href={otherLoginHref} className="block text-sm font-medium text-ink-muted hover:text-brand">Use {otherLoginLabel} instead</Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">{isEmployer ? 'Employer account' : 'Account recovery'}</p>
            <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">Create a new password</h1>
            <p className="mt-3 text-sm leading-7 text-ink-muted">Choose a strong password you haven’t used before.</p>

            {error ? <div className="mt-6"><Alert tone="danger" title="Could not reset password">{error}</Alert></div> : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">New password <span className="ml-1 text-danger-ink" aria-hidden="true">*</span></label>
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface px-3.5 py-2.5 pr-12 text-sm text-ink placeholder:text-ink-subtle hover:border-ink-subtle" required />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-ink">Confirm password <span className="ml-1 text-danger-ink" aria-hidden="true">*</span></label>
                <input id="confirmPassword" type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" autoComplete="new-password" className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle hover:border-ink-subtle" required />
              </div>
              <Button type="submit" loading={isLoading} className="w-full">Reset password</Button>
            </form>
          </>
        )}
      </div>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-screen bg-surface" />}><ResetPasswordForm /></Suspense>;
}
