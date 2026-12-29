'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, type AlertTone } from './alert';
import { cn, focusRing } from './utils';

/** Single transient notification. Auto-dismisses after `duration` ms (0 disables); pauses on hover/focus. */
export function Toast({
  tone = 'info',
  title,
  children,
  onDismiss,
  duration = 4000,
  className,
}: {
  tone?: AlertTone;
  title: string;
  children?: ReactNode;
  onDismiss?: () => void;
  duration?: number;
  className?: string;
}) {
  const [paused, setPaused] = useState(false);
  const [closing, setClosing] = useState(false);
  const onDismissRef = useRef(onDismiss);
  const closingRef = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => () => {
    if (exitTimer.current) clearTimeout(exitTimer.current);
  }, []);

  const dismiss = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    exitTimer.current = setTimeout(() => onDismissRef.current?.(), 180);
  }, []);

  useEffect(() => {
    if (!duration || duration < 0 || paused || closing) return;
    const timer = setTimeout(dismiss, duration);
    return () => clearTimeout(timer);
  }, [duration, paused, closing, dismiss]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Alert
        tone={tone}
        title={title}
        onDismiss={dismiss}
        className={cn(
          'shadow-lg',
          closing ? 'animate-[toast-out_180ms_ease-in_forwards]' : 'animate-[toast-in_200ms_var(--ease-out-soft)]',
          className
        )}
      >
        {children}
      </Alert>
    </div>
  );
}

/** Fixed live region for a stack of toasts (polite for status, assertive for danger handled by Alert). */
export function ToastRegion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className={cn('pointer-events-none fixed bottom-4 right-4 z-[110] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2', className)}
    >
      <div className="pointer-events-auto flex flex-col gap-2">{children}</div>
    </div>
  );
}

/** Convenience dismiss button usable inside custom toast content. */
export function ToastDismiss({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button type="button" aria-label="Dismiss notification" onClick={onClick} className={cn('rounded-item p-1 hover:bg-surface-subtle', focusRing, className)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}
