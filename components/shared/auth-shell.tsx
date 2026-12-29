'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { ThemeSwitch } from '@/components/ds';
import { cn } from '@/components/ds';

export function AuthShell({
  children,
  backHref = '/',
  backLabel = 'Back',
  maxWidth = 'max-w-lg',
}: {
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
  maxWidth?: string;
}) {
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;

      // Always visible near the top of the page.
      if (currentY <= 80) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }

      const delta = currentY - lastScrollY.current;
      // Ignore tiny scroll noise from trackpads / inertia.
      if (Math.abs(delta) >= 8) {
        setHidden(delta > 0);
        lastScrollY.current = currentY;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <main className="min-h-screen bg-surface">
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 border-b border-line bg-surface/95 backdrop-blur transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none',
          hidden ? '-translate-y-full invisible' : 'translate-y-0 visible'
        )}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center" aria-label="TaapHire home">
            <Logo size="md" />
          </Link>
          <ThemeSwitch />
        </div>
      </header>

      <div className={`mx-auto w-full ${maxWidth} px-4 pb-10 pt-24 sm:px-6 sm:pt-28`}>
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-brand">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Link>

        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
