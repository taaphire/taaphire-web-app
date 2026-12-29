'use client';

import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';

export default function VerificationSuccessPage() {
  const router = useRouter();

  return (
    <AuthShell backHref="/" backLabel="Back to website">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-3xl font-display font-bold tracking-tight text-ink">Email verified</h1>
        <p className="mt-3 text-sm leading-7 text-ink-muted">Your email is confirmed. You can now sign in and continue setting up your TaapHire account.</p>
        <div className="mt-8">
          <Button className="w-full" onClick={() => router.push('/auth/login')}>Continue to login</Button>
        </div>
      </div>
    </AuthShell>
  );
}
