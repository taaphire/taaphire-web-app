'use client';

import { BriefcaseBusiness, ShieldCheck, Wallet, Globe2, FileCheck2, Users } from 'lucide-react';

interface FeaturesProps {
  audience: 'talent' | 'hiring';
}

const content = {
  hiring: {
    eyebrow: 'Why companies choose TaapHire',
    title: 'The employment layer for hiring across borders.',
    body: 'Build your team without opening a local entity in every market. TaapHire gives you one operational partner for hiring, contracts, payroll, and compliance.',
    items: [
      { icon: Globe2, title: 'Hire across markets', description: 'Employ international talent without setting up a local legal entity in every country.' },
      { icon: FileCheck2, title: 'Compliant contracts', description: 'Use locally appropriate employment agreements with clear terms and responsibilities.' },
      { icon: Wallet, title: 'Payroll handled', description: 'Run payroll, statutory deductions, and payment operations through a single process.' },
      { icon: ShieldCheck, title: 'Reduced risk', description: 'Lower operational and compliance risk with structured employment support.' },
    ],
  },
  talent: {
    eyebrow: 'Why talent chooses TaapHire',
    title: 'International work, with the right support behind you.',
    body: 'TaapHire helps you access serious opportunities and gives you a clear employment structure, reliable payments, and professional support.',
    items: [
      { icon: BriefcaseBusiness, title: 'Real opportunities', description: 'Connect with companies hiring for meaningful remote and hybrid roles.' },
      { icon: FileCheck2, title: 'Clear contracts', description: 'Work under documented terms that define role, pay, and expectations.' },
      { icon: Wallet, title: 'Reliable payments', description: 'Get paid through a structured payroll process with transparent records.' },
      { icon: Users, title: 'Local support', description: 'Work across borders without carrying the burden of international employment alone.' },
    ],
  },
} as const;

export function Features({ audience }: FeaturesProps) {
  const c = content[audience];
  return (
    <section id="features" className="bg-page py-20 sm:py-24">
      <div key={audience} className="audience-in mx-auto max-w-7xl px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">{c.eyebrow}</p>
          <h2 className="mt-4 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">{c.title}</h2>
          <p className="mt-4 text-lg leading-8 text-ink-muted">{c.body}</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {c.items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-muted">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
