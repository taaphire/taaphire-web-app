'use client';

import type { ReactNode } from 'react';
import { cn, focusRing } from './utils';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const tones: Record<AlertTone, { wrap: string; icon: string; role: 'status' | 'alert' }> = {
  info: { wrap: 'bg-brand-soft border-brand-line text-brand-ink', icon: 'text-brand-ink', role: 'status' },
  success: { wrap: 'bg-success-soft border-success-line text-success-ink', icon: 'text-success-ink', role: 'status' },
  warning: { wrap: 'bg-warning-soft border-warning-line text-warning-ink', icon: 'text-warning-ink', role: 'status' },
  danger: { wrap: 'bg-danger-soft border-danger-line text-danger-ink', icon: 'text-danger-ink', role: 'alert' },
};

/** Clear ring glyph with generous padding between the symbol and the circle. */
function AlertIcon({ tone }: { tone: AlertTone }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.6" />
      {tone === 'success' ? (
        <path d="M8 12.3l2.6 2.6L16.2 9.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ) : tone === 'info' ? (
        <>
          <path d="M12 11.2v4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="8" r="1.1" fill="currentColor" />
        </>
      ) : (
        <>
          <path d="M12 7.8v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16.3" r="1.1" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function Alert({
  tone = 'info',
  title,
  children,
  onDismiss,
  className,
}: {
  tone?: AlertTone;
  title: string;
  children?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  const style = tones[tone];
  return (
    <div role={style.role} className={cn('flex items-start gap-3 rounded-control border px-4 py-3 text-sm', style.wrap, className)}>
      <span className={cn('inline-flex', style.icon)}><AlertIcon tone={tone} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <p className="mt-1 text-xs leading-5">{children}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className={cn('rounded-item p-1 transition-[background-color] duration-200 hover:bg-surface/50', focusRing)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
