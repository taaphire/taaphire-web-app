'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Alert, Button, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const isEmployer = searchParams.get('from') === 'employer';
  const loginHref = isEmployer ? '/employer/login' : '/auth/login';

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, from: isEmployer ? 'employer' : undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to send reset email');
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell backHref={loginHref} backLabel="Back to login">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        {success ? (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h1 className="mt-5 text-2xl font-display font-bold text-ink">Check your email</h1>
            <p className="mt-3 text-sm leading-7 text-ink-muted">If an account exists for <span className="font-medium text-ink">{email}</span>, we sent a password reset link.</p>
            <div className="mt-8 space-y-3">
              <Link href={loginHref} className="block"><Button className="w-full">Back to login</Button></Link>
              <button type="button" onClick={() => { setSuccess(false); setEmail(''); }} className="text-sm font-medium text-ink-muted hover:text-brand">Try a different email</button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">{isEmployer ? 'Employer account' : 'Account recovery'}</p>
            <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">Reset your password</h1>
            <p className="mt-3 text-sm leading-7 text-ink-muted">Enter your email address and we’ll send you a reset link.</p>

            {error ? <div className="mt-6"><Alert tone="danger" title="Could not send reset link">{error}</Alert></div> : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <Input id="email" label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
              <Button type="submit" loading={isLoading} className="w-full">Send reset link</Button>
            </form>

            <p className="mt-8 text-sm text-ink-muted">Remembered it? <Link href={loginHref} className="font-medium text-brand hover:text-brand-ink">Log in</Link></p>
          </>
        )}
      </div>
    </AuthShell>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
