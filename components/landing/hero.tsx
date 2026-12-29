'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Wallet } from 'lucide-react';
import { Button } from '@/components/ds';

interface HeroProps {
  audience: 'talent' | 'hiring';
}

const content = {
  hiring: {
    eyebrow: 'International Employer of Record',
    title: 'Hire international talent without setting up a local entity.',
    body: 'TaapHire helps companies employ, pay, and manage talent across borders through one compliant workflow. You focus on the work. We handle the employment layer.',
    primary: { href: '/employer/signup', label: 'Hire with TaapHire' },
    secondary: { href: '/#how-it-works', label: 'See how it works' },
    points: [
      'Compliant local employment contracts',
      'Payroll and statutory handling',
      'One partner across international markets',
    ],
    panelTitle: 'Built for cross-border hiring',
    panelRows: [
      { icon: ShieldCheck, label: 'Compliance', value: 'Local employment structure' },
      { icon: Wallet, label: 'Payroll', value: 'On-time, documented payments' },
      { icon: Globe2, label: 'Coverage', value: 'International hiring support' },
    ],
  },
  talent: {
    eyebrow: 'Work with international companies',
    title: 'Get hired by international teams, with local employment support.',
    body: 'TaapHire connects professionals to serious international opportunities and supports the employment, payroll, and documentation behind the role.',
    primary: { href: '/talent/signup', label: 'Create talent profile' },
    secondary: { href: '/about', label: 'Learn about TaapHire' },
    points: [
      'Verified opportunities from international employers',
      'Clear contracts and payment terms',
      'Local employment support you can trust',
    ],
    panelTitle: 'Built for talent',
    panelRows: [
      { icon: ShieldCheck, label: 'Protection', value: 'Formal employment terms' },
      { icon: Wallet, label: 'Payments', value: 'Reliable payroll process' },
      { icon: Globe2, label: 'Opportunity', value: 'International teams, local support' },
    ],
  },
} as const;

export function Hero({ audience }: HeroProps) {
  const c = content[audience];

  return (
    <section className="relative overflow-hidden bg-surface pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,color-mix(in_srgb,var(--ds-brand)_14%,transparent),transparent)]" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
        <div key={audience} className="audience-in relative lg:col-span-7">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand">{c.eyebrow}</p>
          <h1 className="max-w-4xl text-4xl font-display font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {c.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-muted">
            {c.body}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={c.primary.href}>
              <Button className="w-full sm:w-auto">
                {c.primary.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href={c.secondary.href}>
              <Button variant="secondary" className="w-full sm:w-auto">{c.secondary.label}</Button>
            </Link>
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {c.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-sm text-ink-muted">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div key={`${audience}-panel`} className="audience-in relative lg:col-span-5">
          <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
            <div className="border-b border-line pb-5">
              <p className="text-sm font-medium text-ink-muted">TaapHire workspace</p>
              <p className="mt-1 text-lg font-semibold text-ink">{c.panelTitle}</p>
            </div>

            <div className="mt-5 space-y-4">
              {c.panelRows.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-4">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{row.label}</p>
                      <p className="mt-1 text-sm text-ink-muted">{row.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl bg-brand px-4 py-4 text-white">
              <p className="text-sm font-medium text-white/80">Outcome</p>
              <p className="mt-1 text-base font-semibold">
                {audience === 'hiring' ? 'Hire faster. Stay compliant. Scale across borders.' : 'Find real roles. Get paid reliably. Work with confidence.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
