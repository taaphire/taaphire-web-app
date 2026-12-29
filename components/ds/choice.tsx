'use client';

import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn, focusRing } from './utils';

/** Fieldset wrapper for grouped controls (checkbox/radio sets). */
export function FieldGroup({
  legend,
  description,
  error,
  children,
  className,
}: {
  legend: string;
  description?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  const uid = useId();
  return (
    <fieldset aria-describedby={[description && `${uid}-desc`, error && `${uid}-err`].filter(Boolean).join(' ') || undefined} className={cn('min-w-0 rounded-surface border border-line bg-surface p-4', error && 'border-danger', className)}>
      <legend className="px-1 text-sm font-semibold text-ink">{legend}</legend>
      {description && <p id={`${uid}-desc`} className="mb-3 text-xs leading-5 text-ink-subtle">{description}</p>}
      <div className="space-y-2">{children}</div>
      {error && <p id={`${uid}-err`} className="mt-2 text-xs text-danger-ink">{error}</p>}
    </fieldset>
  );
}

/** Tokenized checkbox with native input semantics (type="checkbox"). */
export function Checkbox({
  label,
  description,
  error,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  description?: string;
  error?: string;
}) {
  const uid = useId();
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <span className="relative mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          id={uid}
          type="checkbox"
          aria-invalid={!!error}
          aria-describedby={description ? `${uid}-desc` : undefined}
          className={cn(
            'peer h-5 w-5 cursor-pointer appearance-none rounded-[5px] border bg-surface transition-[background-color,border-color] duration-200 disabled:cursor-not-allowed disabled:opacity-60',
            error ? 'border-danger' : 'border-line-strong hover:border-brand-strong',
            'checked:border-brand-strong checked:bg-brand-strong',
            focusRing
          )}
          {...rest}
        />
        <svg className="pointer-events-none absolute opacity-0 transition-opacity duration-200 peer-checked:opacity-100" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 12.5l4 4 10-9" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div className="min-w-0">
        <label htmlFor={uid} className="block cursor-pointer text-sm font-medium text-ink">{label}</label>
        {description && <p id={`${uid}-desc`} className="text-xs leading-5 text-ink-subtle">{description}</p>}
        {error && <p className="mt-1 text-xs text-danger-ink">{error}</p>}
      </div>
    </div>
  );
}

/** Radio option for use inside FieldGroup. */
export function RadioOption({
  label,
  description,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  description?: string;
}) {
  const uid = useId();
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <input
        id={uid}
        type="radio"
        className={cn(
          'mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brand-strong disabled:cursor-not-allowed disabled:opacity-60',
          focusRing
        )}
        {...rest}
      />
      <div className="min-w-0">
        <label htmlFor={uid} className="block cursor-pointer text-sm font-medium text-ink">{label}</label>
        {description && <p className="text-xs leading-5 text-ink-subtle">{description}</p>}
      </div>
    </div>
  );
}

/** Summary of form errors for screen readers and quick navigation to fields. */
export function FormErrorSummary({
  title = 'Please fix the following',
  errors,
  className,
}: {
  title?: string;
  errors: Array<{ id: string; message: string }>;
  className?: string;
}) {
  if (!errors.length) return null;
  return (
    <div role="alert" className={cn('rounded-control border border-danger bg-danger-soft p-4 text-sm text-danger-ink', className)}>
      <p className="font-semibold">{title}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
        {errors.map((e) => (
          <li key={e.id}><a href={`#${e.id}`} className="underline hover:no-underline">{e.message}</a></li>
        ))}
      </ul>
    </div>
  );
}
