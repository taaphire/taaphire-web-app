'use client';

import Link from 'next/link';
import { Button } from '@/components/ds';

interface HowItWorksProps {
  audience: 'talent' | 'hiring';
}

const hiringSteps = [
  { number: '01', title: 'Define the role', description: 'Tell us who you need, where they will work, and the employment terms you want to offer.' },
  { number: '02', title: 'Select the right person', description: 'Choose from qualified professionals across markets who match your role, skills, and working style.' },
  { number: '03', title: 'Confirm the offer', description: 'Align on compensation and start date. TaapHire prepares the compliant local employment setup.' },
  { number: '04', title: 'We run the employment layer', description: 'TaapHire handles contracts, payroll, and statutory obligations while you manage day-to-day work.' },
];

const talentSteps = [
  { number: '01', title: 'Create your profile', description: 'Share your skills, experience, and work preferences so the right companies can evaluate you.' },
  { number: '02', title: 'Get matched to roles', description: 'Apply to opportunities that fit your profile and career goals.' },
  { number: '03', title: 'Sign with confidence', description: 'Review clear role and payment terms before you start.' },
  { number: '04', title: 'Work and get paid', description: 'Focus on doing great work while employment and payroll operations are handled properly.' },
];

export function HowItWorks({ audience }: HowItWorksProps) {
  const steps = audience === 'hiring' ? hiringSteps : talentSteps;
  return (
    <section id="how-it-works" className="bg-surface py-20 sm:py-24">
      <div key={audience} className="audience-in mx-auto max-w-7xl px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">How it works</p>
          <h2 className="mt-4 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">
            {audience === 'hiring' ? 'A simple path from offer to onboarded.' : 'A clear path from profile to payday.'}
          </h2>
          <p className="mt-4 text-lg leading-8 text-ink-muted">
            {audience === 'hiring'
              ? 'TaapHire removes the operational friction of cross-border hiring so your team can move quickly and stay compliant.'
              : 'TaapHire makes international work feel structured, with clear steps and support from application to payment.'}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <div key={step.number} className="rounded-2xl border border-line bg-page p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">{step.number}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link href={audience === 'hiring' ? '/employer/signup' : '/talent/signup'}>
            <Button>{audience === 'hiring' ? 'Start hiring' : 'Create your profile'}</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
