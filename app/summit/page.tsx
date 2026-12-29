import { Metadata } from 'next';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ds';
import { Calendar, Clock, MapPin } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Taap Summit 2026 | TaapHire',
  description: 'Join TaapHire for a conversation on hiring, employment, and building teams across borders.',
};

export default function SummitPage() {
  return (
    <main className="min-h-screen bg-surface">
      <Navbar />

      <section className="px-6 pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Taap Summit 2026</p>
          <h1 className="mt-4 text-4xl font-display font-bold tracking-tight text-ink sm:text-5xl">
            International hiring, without borders.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-ink-muted">
            A focused event for founders, HR leaders, and operators building distributed teams across international markets.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-page px-4 py-2"><Calendar className="h-4 w-4 text-brand" aria-hidden="true" />20 Nov 2026</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-page px-4 py-2"><Clock className="h-4 w-4 text-brand" aria-hidden="true" />6:00 PM WAT</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-page px-4 py-2"><MapPin className="h-4 w-4 text-brand" aria-hidden="true" />Virtual</span>
          </div>

          <div className="mt-8">
            <a href="https://luma.com/482c80ux" target="_blank" rel="noopener noreferrer">
              <Button>Reserve your seat</Button>
            </a>
          </div>
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-line bg-page p-2 shadow-sm sm:p-3">
            <iframe
              src="https://luma.com/embed/event/evt-iEfRrWxUxAxzy4v/simple"
              className="block h-[700px] w-full rounded-2xl border-0 sm:h-[500px] lg:h-[450px]"
              allow="fullscreen; payment"
              title="Taap Summit 2026 registration"
            />
          </div>
          <p className="mt-6 text-center text-sm text-ink-muted">
            Trouble viewing the form?{' '}
            <a href="https://luma.com/482c80ux" target="_blank" rel="noopener noreferrer" className="font-medium text-brand hover:text-brand-ink">
              Register directly on Luma
            </a>.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
