'use client';

import { useId } from 'react';
import { cn, focusRing } from './utils';

/** Single accessible switch control: entire row is clickable, keyboard-operable, and labeled. */
export function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const uid = useId();
  const labelId = `${uid}-label`;
  const descId = `${uid}-desc`;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={descId}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full items-start justify-between gap-4 rounded-control px-1 py-1 text-left transition-colors duration-200 hover:bg-surface-subtle',
        focusRing,
        disabled && 'cursor-not-allowed opacity-60 hover:bg-transparent'
      )}
    >
      <span className="min-w-0">
        <span id={labelId} className="block text-sm font-medium text-ink">{label}</span>
        <span id={descId} className="block text-xs leading-5 text-ink-subtle">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center overflow-hidden rounded-full border transition-[border-color] duration-300 ease-out',
          checked ? 'border-brand-strong' : 'border-line-strong'
        )}
      >
        {/* Track layers: base (off) + fill (on). Fill fades/scales in progressively as knob moves. */}
        <span className="absolute inset-0 rounded-full bg-line-strong" />
        <span
          className={cn(
            'absolute inset-0 rounded-full bg-brand-strong transition-[opacity,transform] duration-300 ease-out',
            checked ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          )}
          style={{ transformOrigin: 'left center' }}
        />
        {/* Knob: moves progressively between states */}
        <span
          className={cn(
            'relative inline-block h-4 w-4 rounded-full bg-surface shadow-sm transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
            checked ? 'translate-x-[22px] scale-[1.02]' : 'translate-x-[2px] scale-100'
          )}
        />
      </span>
    </button>
  );
}
