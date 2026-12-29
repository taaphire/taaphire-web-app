'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { SkillsShowcase } from '@/components/landing/skills-showcase';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Button } from '@/components/ds';

export default function HomePage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('hiring');

  return (
    <main className="min-h-screen bg-surface">
      <Navbar audience={audience} setAudience={setAudience} />
      <Hero audience={audience} />
      <HowItWorks audience={audience} />
      <Features audience={audience} />
      <SkillsShowcase />

      <section className="border-y border-line bg-page py-20 sm:py-24">
        <div key={audience} className="audience-in mx-auto max-w-4xl px-6 text-center lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Ready when you are</p>
          <h2 className="mt-4 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">
            {audience === 'hiring' ? 'Build your international team the right way.' : 'Take your next role with confidence.'}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-ink-muted">
            {audience === 'hiring'
              ? 'Create an employer account to start hiring with compliant employment, payroll, and local support handled by TaapHire.'
              : 'Create your profile to connect with international companies hiring across borders and get the employment support you need.'}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={audience === 'hiring' ? '/employer/signup' : '/talent/signup'}>
              <Button className="w-full sm:w-auto">{audience === 'hiring' ? 'Create employer account' : 'Create talent profile'}</Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary" className="w-full sm:w-auto">Talk to our team</Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
