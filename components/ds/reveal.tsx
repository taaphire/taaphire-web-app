'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';
import { cn } from './utils';

/* Reveal-on-scroll: loads/animates content when it enters view.
   - Plays once per mount (so scroll up/down won't replay). Reloading the page remounts = plays again. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    if (visible) return; // revealed once per mount; no replay on scroll up/down
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect(); // once only (no replay on scroll up/down)
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduce, visible]);

  return (
    <div
      ref={ref}
      className={cn(
        'transition-[opacity,transform] duration-300 ease-out',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3',
        className
      )}
      style={{ transitionDelay: reduce ? '0ms' : `${delay}ms` }}
    >
      {children}
    </div>
  );
}
