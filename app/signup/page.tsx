'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Building2, UserCircle2 } from 'lucide-react';
import { Button } from '@/components/ds';
import { cn } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';

const options = [
  {
    id: 'talent' as const,
    title: 'I’m looking for work',
    description: 'Create a talent profile to discover opportunities with international companies hiring across borders.',
    href: '/talent/signup',
    icon: UserCircle2,
  },
  {
    id: 'employer' as const,
    title: 'I’m hiring talent',
    description: 'Set up an employer account to hire, onboard, and pay international talent compliantly.',
    href: '/employer/signup',
    icon: Building2,
  },
];

export default function SignupSelectionPage() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<'talent' | 'employer' | null>(null);

  const handleContinue = () => {
    const selected = options.find((o) => o.id === selectedType);
    if (selected) router.push(selected.href);
  };

  return (
    <AuthShell backHref="/" backLabel="Back to website" maxWidth="max-w-3xl">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Get started</p>
        <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">How will you use TaapHire?</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">Choose the account type that fits your goal. You can always contact us if you need help deciding.</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2" role="radiogroup" aria-label="Account type">
          {options.map((option) => {
            const Icon = option.icon;
            const selected = selectedType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setSelectedType(option.id)}
                className={cn(
                  'rounded-2xl border p-6 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
                  selected ? 'border-brand bg-brand-soft/30 ring-1 ring-brand' : 'border-line bg-surface hover:border-brand/40',
                )}
              >
                <span className={cn('inline-flex h-11 w-11 items-center justify-center rounded-xl', selected ? 'bg-brand text-white' : 'bg-brand/10 text-brand')}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-semibold text-ink">{option.title}</h2>
                <p className="mt-2 text-sm leading-7 text-ink-muted">{option.description}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={handleContinue} disabled={!selectedType} className="sm:min-w-44">Continue</Button>
          <p className="text-sm text-ink-muted">
            Already have an account?{' '}
            <Link href="/auth/login" className="font-medium text-brand hover:text-brand-ink">Talent login</Link>
            <span className="mx-1.5 text-ink-subtle" aria-hidden="true">·</span>
            <Link href="/employer/login" className="font-medium text-brand hover:text-brand-ink">Employer login</Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
