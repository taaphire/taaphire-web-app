'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn, focusRing } from './utils';

/** Accessible modal dialog or side sheet: Escape, outside click, focus trap, scroll lock, focus return. */
export function Modal({
  open,
  onClose,
  title,
  description,
  placement = 'center',
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  placement?: 'center' | 'sheet';
  children: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? []);

    const raf = requestAnimationFrame(() => (focusables()[0] ?? panel)?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      requestAnimationFrame(() => triggerRef.current?.focus());
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[100] flex bg-scrim p-4 backdrop-blur-[2px] animate-[overlay-in_200ms_ease-out]',
        placement === 'sheet' ? 'justify-end p-0' : 'items-center justify-center'
      )}
      onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'flex max-h-[calc(100vh-2rem)] flex-col border border-line bg-surface shadow-xl outline-none',
          placement === 'sheet'
            ? 'h-full w-[min(24rem,100vw)] rounded-l-section animate-[sheet-in_300ms_var(--ease-out-soft)]'
            : 'w-full max-w-lg rounded-section animate-[dialog-in_300ms_var(--ease-out-soft)]'
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id={titleId} className="font-display text-base font-semibold text-ink">{title}</h2>
            {description && <p id={descId} className="mt-1 text-xs leading-5 text-ink-muted">{description}</p>}
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className={cn('rounded-item p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink', focusRing)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 text-sm leading-6 text-ink-muted">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
