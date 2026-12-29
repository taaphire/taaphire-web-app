'use client';

import { useRef, useSyncExternalStore } from 'react';
import { useTheme } from '@/components/shared/theme-provider';
import { useSlideIndicator } from './use-slide-indicator';
import { cn, focusRing } from './utils';

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  // Hydration-safe mount check without setState in an effect.
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const current = mounted ? resolvedTheme : 'dark';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const slide = useSlideIndicator(containerRef, current);

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Color mode"
      className="relative inline-flex shrink-0 items-center rounded-control border border-line bg-surface p-1 shadow-sm"
    >
      {slide.ready && (
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-0 top-0 rounded-item bg-brand-strong shadow-sm transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
            !slide.animate && 'transition-none'
          )}
          style={{
            transform: `translate(${slide.left}px, ${slide.top}px)`,
            width: `${slide.width}px`,
            height: `${slide.height}px`,
          }}
        />
      )}
      {(['light', 'dark'] as const).map((mode) => {
        const active = current === mode;
        return (
          <button
            key={mode}
            type="button"
            data-slide-item
            data-slide-active={active}
            aria-pressed={active}
            onClick={() => setTheme(mode)}
            className={cn(
              'relative z-10 inline-flex min-h-[36px] items-center gap-2 rounded-item px-3 py-1.5 text-xs font-medium capitalize transition-colors duration-200 ease-out',
              focusRing,
              active
                ? cn('text-white', !slide.ready && 'bg-brand-strong shadow-sm')
                : 'text-ink-muted hover:text-ink'
            )}
          >
            {mode === 'light' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <span>{mode}</span>
          </button>
        );
      })}
    </div>
  );
}
