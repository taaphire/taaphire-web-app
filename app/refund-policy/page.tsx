import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-surface">
      <Navbar />
      <div className="px-6 pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-4xl rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-10">
          <Link href="/" className="text-sm font-medium text-brand hover:text-brand-ink">← Back to home</Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-brand">Legal</p>
          <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Refund Policy</h1>
          <p className="mt-3 text-sm text-ink-muted">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-ink-muted sm:text-base">
            <p>We aim to be fair and transparent about billing. This policy explains how refunds are handled for TaapHire services.</p>

            <section>
              <h2 className="text-xl font-semibold text-ink">1. Service fees</h2>
              <p className="mt-2">Fees for services already rendered, including processed payroll, completed onboarding work, or active subscription periods, are generally non-refundable unless otherwise required by law.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">2. Eligible refund requests</h2>
              <p className="mt-2">You may request a refund review for duplicate charges, billing errors, or charges made after a confirmed cancellation. Requests should be made within 14 days of the charge.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">3. How to request a refund</h2>
              <p className="mt-2">Email <a href="mailto:hello@taaphire.com" className="font-medium text-brand hover:text-brand-ink">hello@taaphire.com</a> with your account email, charge details, and reason for the request. We’ll review and respond with next steps.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">4. Processing time</h2>
              <p className="mt-2">Approved refunds are issued to the original payment method. Processing times depend on your payment provider.</p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
