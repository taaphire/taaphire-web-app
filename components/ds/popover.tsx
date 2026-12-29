'use client';

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useOverlayPosition } from './use-overlay-position';
import { cn, focusRing } from './utils';

const PopoverCloseContext = createContext<() => void>(() => {});

/** Call inside a DisclosurePopover to close it and return focus to its trigger. */
export function usePopoverClose() {
  return useContext(PopoverCloseContext);
}

/** Non-modal overlay panel for on-demand options. Closes on outside click / Escape. */
export function DisclosurePopover({
  label,
  panelLabel,
  badge,
  children,
  className,
}: {
  label: string;
  panelLabel: string;
  badge?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback((returnFocus = false) => {
    const active = document.activeElement;
    const focusInside = !!(active && panelRef.current?.contains(active));
    setOpen(false);
    // Never leave focus inside an aria-hidden/inert panel when dismissed.
    if (returnFocus || focusInside) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    // Move focus into the opened panel.
    const raf = requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('button, select, input');
      first?.focus();
    });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(raf);
    };
  }, [open, close]);

  const position = useOverlayPosition({ open, rootRef, panelRef });

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      <button
        ref={triggerRef}
        type="button"
        className={cn('inline-flex items-center gap-2 rounded-item px-1 py-1 text-sm font-medium text-brand-ink hover:bg-brand-soft', focusRing)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => (open ? close(false) : setOpen(true))}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn('transition-transform duration-200 ease-out', open && 'rotate-180')}>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{open ? label.replace(/^Show /, 'Hide ') : label}</span>
        {badge !== undefined && (
          <span className="ml-1 rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-ink-muted">{badge}</span>
        )}
      </button>

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="false"
        aria-label={panelLabel}
        aria-hidden={!open}
        inert={!open}
        style={position.style}
        className={cn(
          'absolute z-40 w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-panel border bg-surface p-4 shadow-lg border-line',
          position.side === 'bottom' ? 'top-[calc(100%+8px)] origin-top-left' : 'bottom-[calc(100%+8px)] origin-bottom-left',
          'transition-[opacity,transform] duration-200 ease-out',
          open && 'will-change-transform',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : cn('pointer-events-none scale-[0.96] opacity-0', position.side === 'bottom' ? '-translate-y-2' : 'translate-y-2')
        )}
      >
        <PopoverCloseContext.Provider value={() => close(true)}>
          {children}
        </PopoverCloseContext.Provider>
      </div>
    </div>
  );
}
