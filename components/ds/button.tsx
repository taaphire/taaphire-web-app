'use client';

import type { ButtonHTMLAttributes } from 'react';
import { SuccessBurst, Spinner } from './feedback';
import { cn, focusRing } from './utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const base =
  'relative inline-flex min-h-[44px] items-center justify-center gap-2 rounded-control px-5 py-2.5 text-sm font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none';

const styles: Record<ButtonVariant, string> = {
  primary: 'bg-brand-strong text-white shadow-sm hover:bg-brand-deep active:bg-brand-active',
  secondary:
    'bg-surface text-ink border border-line-strong shadow-sm hover:bg-surface-subtle active:bg-line/60',
  ghost: 'bg-transparent text-ink-muted hover:bg-surface-subtle active:bg-line/70',
};

// On success, darken solid button for AA text contrast and use currentColor so the check/ripple
// stay high-contrast in both light and dark mode (white on brand-strong; success ink on light surfaces).
const successStyles: Record<ButtonVariant, string> = {
  primary: 'bg-brand-strong text-white border-brand-strong',
  secondary: 'bg-surface text-success-ink border-success',
  ghost: 'bg-transparent text-success-ink',
};

export function Button({
  variant = 'primary',
  loading,
  success,
  successLabel = 'Saved',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  success?: boolean;
  successLabel?: string;
}) {
  return (
    <button
      className={cn(base, styles[variant], success && !loading && successStyles[variant], focusRing, className)}
      disabled={loading || props.disabled}
      aria-busy={loading || success || undefined}
      {...props}
    >
      <span className={cn('inline-flex items-center gap-2', (loading || success) && 'opacity-0')}>
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 inline-flex items-center justify-center" role="status" aria-label="Loading">
          <Spinner size={18} />
          <span className="sr-only">Loading</span>
        </span>
      )}
      {success && !loading && (
        <span className="absolute inset-0 inline-flex items-center justify-center gap-2" role="status">
          <SuccessBurst />
          <span className="text-sm font-semibold">{successLabel}</span>
        </span>
      )}
    </button>
  );
}
