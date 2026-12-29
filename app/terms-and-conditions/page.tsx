import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-surface">
      <Navbar />
      <div className="px-6 pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-4xl rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-10">
          <Link href="/" className="text-sm font-medium text-brand hover:text-brand-ink">← Back to home</Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-brand">Legal</p>
          <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Terms and Conditions</h1>
          <p className="mt-3 text-sm text-ink-muted">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-ink-muted sm:text-base">
            <p>Welcome to TaapHire. By accessing or using our website and services, you agree to be bound by these Terms and Conditions.</p>

            <section>
              <h2 className="text-xl font-semibold text-ink">1. Acceptance of terms</h2>
              <p className="mt-2">By creating an account on TaapHire, you confirm that you are at least 18 years old and have the legal capacity to enter into these terms. If acting on behalf of a company, you represent that you have authority to bind that entity.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">2. User accounts and responsibilities</h2>
              <ul className="mt-2 list-disc space-y-2 pl-5">
                <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                <li>You agree to provide accurate, current, and complete information and keep it updated.</li>
                <li>You must not use the platform for unlawful purposes or to violate applicable laws.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">3. Platform services</h2>
              <p className="mt-2">TaapHire connects talent with employers and provides employment infrastructure services. TaapHire is not a party to the underlying work relationship except where explicitly agreed in writing.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">4. Intellectual property</h2>
              <p className="mt-2">All content, features, and functionality on the TaapHire platform are the property of TaapHire and protected by applicable intellectual property laws.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">5. Limitation of liability</h2>
              <p className="mt-2">To the maximum extent permitted by law, TaapHire shall not be liable for indirect, incidental, special, consequential, or punitive damages arising out of or in connection with your use of the platform.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">6. Contact information</h2>
              <div className="mt-3 rounded-2xl border border-line bg-surface p-5">
                <p><span className="font-medium text-ink">Email:</span> <a href="mailto:hello@taaphire.com" className="text-brand hover:text-brand-ink">hello@taaphire.com</a></p>
                <p className="mt-2"><span className="font-medium text-ink">Phone:</span> <a href="tel:+2347017085741" className="text-brand hover:text-brand-ink">+234 701 708 5741</a></p>
                <p className="mt-2"><span className="font-medium text-ink">Address:</span> 47 Aba Road, Umuahia, Abia State, Nigeria.</p>
              </div>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
