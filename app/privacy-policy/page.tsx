import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-surface">
      <Navbar />
      <div className="px-6 pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-4xl rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-10">
          <Link href="/" className="text-sm font-medium text-brand hover:text-brand-ink">← Back to home</Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-brand">Legal</p>
          <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-ink-muted">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-ink-muted sm:text-base">
            <p>At TaapHire, we are committed to protecting the privacy and personal data of our users, including both talent and employers. This Privacy Policy outlines how we collect, use, and safeguard your information.</p>

            <section>
              <h2 className="text-xl font-semibold text-ink">1. Information we collect</h2>
              <p className="mt-2">We collect information you provide directly to us when you create an account, build your profile, or communicate with us. This may include your name, email address, phone number, location, employment history, and payment details where applicable.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">2. How we use your information</h2>
              <ul className="mt-2 list-disc space-y-2 pl-5">
                <li>To provide, maintain, and improve our services.</li>
                <li>To match talent with potential job opportunities.</li>
                <li>To process payments and prevent fraudulent transactions.</li>
                <li>To send you technical notices, updates, and support messages.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">3. Data sharing and disclosure</h2>
              <p className="mt-2">We do not sell your personal data. We may share your information with employers when you apply for a role, with service providers who assist our operations, or when required by law.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">4. Data security</h2>
              <p className="mt-2">We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-ink">5. Contact us</h2>
              <p className="mt-2">If you have any questions about this Privacy Policy, contact us at <a href="mailto:hello@taaphire.com" className="font-medium text-brand hover:text-brand-ink">hello@taaphire.com</a>.</p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
