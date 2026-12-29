'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';
import { cn } from './utils';

export function Spinner({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={cn('animate-spin text-current', className)}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function SuccessBurst() {
  return (
    <span className="relative inline-flex items-center justify-center text-current" aria-hidden="true">
      <span className="absolute h-8 w-8 rounded-full border-2 border-current/60 animate-[ripple_600ms_ease-out_forwards]" />
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="relative">
        <circle cx="12" cy="12" r="9" className="fill-current/10 stroke-current" strokeWidth="1.5" />
        <path
          d="M7.5 12.5l3 3 6-7"
          className="stroke-current [stroke-dasharray:20] [stroke-dashoffset:20] animate-[draw_320ms_ease-out_120ms_forwards]"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/* 4 dots chasing each other around a circle.
   CSS keyframes rotate each dot 0->360deg (always forward) so it never snaps backward. */
export function FourDotLoader({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('inline-flex flex-col items-center gap-3', className)} role="status" aria-live="polite">
      <div className="relative h-10 w-10" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="dot-chase absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full bg-brand-strong"
            style={{
              marginLeft: -5,
              marginTop: -5,
              animation: 'dot-chase 1.6s cubic-bezier(0.45, 0, 0.25, 1) infinite',
              // Negative delay staggers dots into their starting positions; they keep moving forward.
              animationDelay: `${-i * 0.4}s`,
              opacity: i === 0 ? 1 : 0.45 + i * 0.12,
            }}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-ink-subtle">{label}</span>
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-surface border border-line bg-surface p-5', className)} aria-hidden="true">
      <div className="h-3 w-20 animate-pulse rounded bg-line" />
      <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-line" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-surface-subtle" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-surface-subtle" />
      </div>
    </div>
  );
}

export function ProgressBar({ value, label = 'Profile completion', className }: { value: number; label?: string; className?: string }) {
  const labelId = useId();
  // Animate the displayed number and bar progressively toward the target value.
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);
  const reduce = usePrefersReducedMotion();
  const target = Math.max(0, Math.min(100, value));

  useEffect(() => {
    if (reduce) {
      const raf = requestAnimationFrame(() => {
        displayRef.current = target;
        setDisplay(target);
      });
      return () => cancelAnimationFrame(raf);
    }
    let raf = 0;
    let start: number | null = null;
    const from = displayRef.current;
    const diff = target - from;
    if (diff === 0) return;
    const duration = Math.min(900, Math.max(350, Math.abs(diff) * 12));
    const tick = (ts: number) => {
      if (start === null) start = ts;
      const t = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      const next = from + diff * eased;
      displayRef.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        displayRef.current = target;
        setDisplay(target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce]);

  const shown = Math.round(display);
  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between text-xs text-ink-subtle">
        <span id={labelId}>{label}</span>
        <span className="font-medium tabular-nums text-ink">{shown}%</span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuenow={shown}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-brand-strong" style={{ width: `${display}%` }} />
      </div>
    </div>
  );
}
