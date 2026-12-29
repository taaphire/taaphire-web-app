'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button, ThemeSwitch, cn } from '@/components/ds';
import { useSlideIndicator } from '@/components/ds/use-slide-indicator';
import { Logo } from '@/components/shared/Logo';

interface NavbarProps {
  audience?: 'talent' | 'hiring';
  setAudience?: (audience: 'talent' | 'hiring') => void;
}

const links = [
  { href: '/about', label: 'About' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/knowledge-base', label: 'Knowledge base' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({ audience = 'hiring', setAudience }: NavbarProps) {
  // Match Log in destination to the selected audience where the audience toggle is shown.
  const loginHref = setAudience && audience === 'hiring' ? '/employer/login' : '/auth/login';
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const desktopAudienceRef = useRef<HTMLDivElement | null>(null);
  const mobileAudienceRef = useRef<HTMLDivElement | null>(null);
  const desktopSlide = useSlideIndicator(desktopAudienceRef, audience);
  const mobileSlide = useSlideIndicator(mobileAudienceRef, audience);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
  }

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHowItWorks = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow] duration-200',
        isScrolled || isMobileMenuOpen ? 'border-b border-line bg-surface/95 shadow-sm backdrop-blur' : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-6 lg:px-8">
        <Link href="/" aria-label="TaapHire home" className="inline-flex items-center">
          <Logo size="md" />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={link.href === '/#how-it-works' ? handleHowItWorks : undefined}
              className={cn(
                'text-sm font-medium transition-colors hover:text-brand',
                pathname === link.href ? 'text-brand' : 'text-ink-muted',
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {setAudience ? (
            <div ref={desktopAudienceRef} className="relative inline-flex items-center rounded-full border border-line bg-surface p-1 shadow-sm">
              {desktopSlide.ready && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute left-0 top-0 rounded-full bg-brand-strong shadow-sm transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
                    !desktopSlide.animate && 'transition-none'
                  )}
                  style={{
                    transform: `translate(${desktopSlide.left}px, ${desktopSlide.top}px)`,
                    width: `${desktopSlide.width}px`,
                    height: `${desktopSlide.height}px`,
                  }}
                />
              )}
              {(['hiring', 'talent'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  data-slide-item
                  data-slide-active={audience === value}
                  onClick={() => setAudience(value)}
                  className={cn(
                    'relative z-10 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 ease-out',
                    audience === value ? cn('text-white', !desktopSlide.ready && 'bg-brand-strong shadow-sm') : 'text-ink-muted hover:text-ink',
                  )}
                  aria-pressed={audience === value}
                >
                  {value === 'hiring' ? 'For companies' : 'For talent'}
                </button>
              ))}
            </div>
          ) : null}
          <ThemeSwitch />
          <Link href={loginHref} className="text-sm font-medium text-ink-muted transition-colors hover:text-brand">Log in</Link>
          <Link href="/signup">
            <Button className="min-h-[40px] px-4 py-2">Get started</Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink"
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {isMobileMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="border-t border-line bg-surface px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {setAudience ? (
              <div ref={mobileAudienceRef} className="relative inline-flex w-full items-center rounded-full border border-line bg-surface p-1 shadow-sm">
                {mobileSlide.ready && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute left-0 top-0 rounded-full bg-brand-strong shadow-sm transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
                      !mobileSlide.animate && 'transition-none'
                    )}
                    style={{
                      transform: `translate(${mobileSlide.left}px, ${mobileSlide.top}px)`,
                      width: `${mobileSlide.width}px`,
                      height: `${mobileSlide.height}px`,
                    }}
                  />
                )}
                {(['hiring', 'talent'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    data-slide-item
                    data-slide-active={audience === value}
                    onClick={() => setAudience(value)}
                    className={cn(
                      'relative z-10 flex-1 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 ease-out',
                      audience === value ? cn('text-white', !mobileSlide.ready && 'bg-brand-strong shadow-sm') : 'text-ink-muted hover:text-ink',
                    )}
                    aria-pressed={audience === value}
                  >
                    {value === 'hiring' ? 'For companies' : 'For talent'}
                  </button>
                ))}
              </div>
            ) : null}
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={link.href === '/#how-it-works' ? handleHowItWorks : undefined} className="rounded-md px-2 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink">{link.label}</Link>
            ))}
            <Link href={loginHref} className="rounded-md px-2 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink">Log in</Link>
            <Link href="/signup" className="pt-2"><Button className="w-full">Get started</Button></Link>
          </div>
        </div>
      )}
    </nav>
  );
}
