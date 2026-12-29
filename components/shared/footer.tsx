import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';

const productLinks = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#features', label: 'Why TaapHire' },
  { href: '/#skills', label: 'Talent coverage' },
  { href: '/signup', label: 'Create an account' },
];

const companyLinks = [
  { href: '/about', label: 'About' },
  { href: '/knowledge-base', label: 'Knowledge base' },
  { href: '/contact', label: 'Contact' },
  { href: '/summit', label: 'Taap Summit 2026' },
];

const legalLinks = [
  { href: '/privacy-policy', label: 'Privacy policy' },
  { href: '/refund-policy', label: 'Refund policy' },
  { href: '/terms-and-conditions', label: 'Terms & conditions' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-page">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Link href="/" aria-label="TaapHire home" className="inline-flex items-center">
              <Logo size="md" />
            </Link>
            <p className="mt-5 max-w-md text-sm leading-7 text-ink-muted">
              TaapHire helps companies hire and employ international talent with confidence. We bring
              hiring, local employment structure, and payroll operations into one clear workflow.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[
                { href: 'https://linkedin.com/company/taaphire', label: 'LinkedIn', path: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z' },
                { href: 'https://twitter.com/taaphire', label: 'X', path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
                { href: 'https://instagram.com/taaphire', label: 'Instagram', path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838a4 4 0 100 8 4 4 0 000-8zm6.406-1.845a1.44 1.44 0 11-2.881 0 1.44 1.44 0 012.881 0z' },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`TaapHire on ${item.label}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-brand hover:text-brand"
                >
                  <svg className="h-4.5 w-4.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={item.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="text-sm font-semibold text-ink">Product</h2>
              <ul className="mt-4 space-y-3">
                {productLinks.map((link) => (
                  <li key={link.href}><Link href={link.href} className="text-sm text-ink-muted transition-colors hover:text-ink">{link.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink">Company</h2>
              <ul className="mt-4 space-y-3">
                {companyLinks.map((link) => (
                  <li key={link.href}><Link href={link.href} className="text-sm text-ink-muted transition-colors hover:text-ink">{link.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink">Legal</h2>
              <ul className="mt-4 space-y-3">
                {legalLinks.map((link) => (
                  <li key={link.href}><Link href={link.href} className="text-sm text-ink-muted transition-colors hover:text-ink">{link.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted">© {currentYear} TaapHire. Built for international teams hiring across borders.</p>
          <p className="text-sm text-ink-muted">Remote-first. Compliance-aware.</p>
        </div>
      </div>
    </footer>
  );
}
