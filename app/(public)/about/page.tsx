'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ds';
import { ShieldCheck, Globe2, Handshake } from 'lucide-react';

export default function AboutPage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('hiring');

  const values = [
    {
      title: 'Compliance without complexity',
      desc: 'Cross-border hiring should not require a legal entity in every country. We make the employment layer clear and manageable.',
      icon: ShieldCheck,
    },
    {
      title: 'Built for international teams',
      desc: 'Employment rules, payroll, and obligations differ by market. Our model is designed around that reality, not against it.',
      icon: Globe2,
    },
    {
      title: 'People first',
      desc: 'Technology handles the operations, but employment is about people. We pair solid infrastructure with responsive support.',
      icon: Handshake,
    },
  ];

  return (
    <main className="min-h-screen bg-surface">
      <Navbar audience={audience} setAudience={setAudience} />

      <section className="px-6 pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">About TaapHire</p>
          <h1 className="mt-4 text-4xl font-display font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Employment infrastructure for hiring across borders.
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-ink-muted">
            TaapHire helps international companies hire and employ talent across borders without the complexity of setting up local entities. We handle the employment layer so teams can focus on building great products and businesses.
          </p>
        </div>
      </section>

      <section className="bg-page px-6 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-surface p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Our mission</p>
            <h2 className="mt-3 text-2xl font-display font-bold tracking-tight text-ink sm:text-3xl">Make cross-border hiring simple, trusted, and compliant.</h2>
            <p className="mt-4 text-sm leading-7 text-ink-muted sm:text-base">
              We connect companies with exceptional professionals across markets and provide the employment infrastructure needed to hire compliantly — from contracts and onboarding to payroll and workforce administration.
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-surface p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Our vision</p>
            <h2 className="mt-3 text-2xl font-display font-bold tracking-tight text-ink sm:text-3xl">A world where talent can work anywhere, fairly.</h2>
            <p className="mt-4 text-sm leading-7 text-ink-muted sm:text-base">
              We’re building the trusted layer that lets companies employ international talent with confidence, and gives professionals access to cross-border work with proper local support.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">What we stand for</p>
            <h2 className="mt-4 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Principles that guide how we build.</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="rounded-2xl border border-line bg-page p-6 shadow-sm">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{v.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-ink-muted">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-page px-6 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Why it matters</p>
            <h2 className="mt-4 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Great talent is everywhere. Hiring should be straightforward.</h2>
            <p className="mt-4 text-base leading-8 text-ink-muted">
              Companies want to hire across borders but face fragmented regulations, payroll complexity, and entity setup costs. Talented professionals want international opportunities but need clear contracts and reliable payments. TaapHire brings both sides together with one compliant employment workflow.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            {[
              { value: 'International', label: 'Hiring coverage' },
              { value: 'Compliant', label: 'Employment structure' },
              { value: 'One workflow', label: 'Contracts to payroll' },
              { value: 'Human support', label: 'When it matters' },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-lg font-semibold text-ink">{s.value}</p>
                <p className="mt-1 text-sm text-ink-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl rounded-3xl border border-line bg-page p-8 text-center shadow-sm sm:p-10">
          <h2 className="text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Build your team across borders.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-ink-muted">
            Whether you’re hiring or looking for your next role, TaapHire gives you a clear, compliant way to work across borders.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={audience === 'hiring' ? '/employer/signup' : '/talent/signup'}>
              <Button>{audience === 'hiring' ? 'Create employer account' : 'Create talent profile'}</Button>
            </Link>
            <Link href="/contact"><Button variant="secondary">Talk to our team</Button></Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
