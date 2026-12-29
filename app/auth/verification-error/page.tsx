'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Mail } from 'lucide-react';
import { Alert, Button, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';

export default function VerificationErrorPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send link. Please try again.');
      setMessage({ type: 'success', text: data.message || 'Verification link sent.' });
      setEmail('');
    } catch (error: unknown) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell backHref="/auth/login" backLabel="Back to login">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-center text-2xl font-display font-bold tracking-tight text-ink">Verification link invalid</h1>
        <p className="mt-3 text-center text-sm leading-7 text-ink-muted">This verification link has expired or has already been used. Request a new one below.</p>

        {message ? (
          <div className="mt-6">
            <Alert tone={message.type === 'success' ? 'success' : 'danger'} title={message.type === 'success' ? 'Link sent' : 'Could not send link'}>
              {message.text}
            </Alert>
          </div>
        ) : null}

        <form onSubmit={handleResend} className="mt-6 space-y-5">
          <Input id="resend-email" label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
          <Button type="submit" loading={isLoading} className="w-full">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Resend verification link
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-ink-muted">
          <Link href="/auth/login" className="font-medium text-brand hover:text-brand-ink">Go to login</Link>
        </p>
      </div>
    </AuthShell>
  );
}
