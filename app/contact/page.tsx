'use client';

import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ds';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-surface">
      <Navbar />

      <section className="px-6 pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Contact</p>
            <h1 className="mt-4 text-4xl font-display font-bold tracking-tight text-ink sm:text-5xl">
              Let’s talk about your hiring goals.
            </h1>
            <p className="mt-5 text-lg leading-8 text-ink-muted">
              Have a question about hiring, employment, or partnerships? Reach out and our team will point you in the right direction.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-page p-6 shadow-sm">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-ink">Email us</h2>
              <a href="mailto:hello@taaphire.com" className="mt-2 inline-block text-sm font-medium text-brand hover:text-brand-ink">
                hello@taaphire.com
              </a>
              <p className="mt-2 text-sm leading-7 text-ink-muted">We typically respond within 24 hours.</p>
            </div>

            <div className="rounded-2xl border border-line bg-page p-6 shadow-sm">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-ink">Call us</h2>
              <a href="tel:+2347017085741" className="mt-2 inline-block text-sm font-medium text-brand hover:text-brand-ink">
                +234 701 708 5741
              </a>
              <p className="mt-2 text-sm leading-7 text-ink-muted">Mon – Fri, 9:00 AM – 5:00 PM (WAT).</p>
            </div>

            <div className="rounded-2xl border border-line bg-page p-6 shadow-sm">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-ink">Visit us</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">
                47 Aba Road,<br />Umuahia, Abia State,<br />Nigeria
              </p>
            </div>
          </div>

          <div className="mt-14 rounded-3xl border border-line bg-page p-8 text-center shadow-sm sm:p-10">
            <h2 className="text-2xl font-display font-bold tracking-tight text-ink sm:text-3xl">Ready to build your team?</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-ink-muted sm:text-base">
              Create an account to get started, or explore how TaapHire supports hiring and employment across borders.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup"><Button>Get started</Button></Link>
              <Link href="/knowledge-base"><Button variant="secondary">Learn more</Button></Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
