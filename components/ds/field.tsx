'use client';

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn, dangerFocusRing, focusRing } from './utils';

export function FieldLabel({
  htmlFor,
  children,
  optional,
  required,
}: {
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
      {children}
      {required && <span className="ml-1 text-danger-ink" aria-hidden="true">*</span>}
      {optional && <span className="ml-2 text-xs font-normal text-ink-subtle">(optional)</span>}
    </label>
  );
}

const controlBase =
  'min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-[border-color,box-shadow,background-color] duration-200 ease-out disabled:cursor-not-allowed read-only:bg-surface-subtle';

const helperTone = {
  error: 'text-danger-ink',
  success: 'text-success-ink',
  hint: 'text-ink-subtle',
};

export function Input({
  label,
  hint,
  error,
  success,
  optional,
  id,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  success?: string;
  optional?: boolean;
}) {
  const generated = useId();
  const inputId = id || `field-${generated}`;
  const describedBy = error
    ? `${inputId}-error`
    : success
      ? `${inputId}-success`
      : hint
        ? `${inputId}-hint`
        : undefined;

  return (
    <div className="w-full">
      <FieldLabel htmlFor={inputId} optional={optional} required={rest.required}>{label}</FieldLabel>
      <input
        id={inputId}
        type="text"
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={cn(
          controlBase,
          'disabled:bg-surface-subtle disabled:text-ink-subtle',
          error
            ? 'border-danger'
            : success
              ? 'border-success'
              : 'border-line-strong hover:border-ink-subtle',
          error ? dangerFocusRing : focusRing,
          className
        )}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-error`} className={cn('mt-1.5 text-xs', helperTone.error)}>{error}</p>
      ) : success ? (
        <p id={`${inputId}-success`} className={cn('mt-1.5 text-xs', helperTone.success)}>{success}</p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className={cn('mt-1.5 text-xs', helperTone.hint)}>{hint}</p>
      ) : null}
    </div>
  );
}

export function Textarea({
  label,
  hint,
  error,
  optional,
  id,
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
}) {
  const generated = useId();
  const inputId = id || `textarea-${generated}`;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="w-full">
      <FieldLabel htmlFor={inputId} optional={optional} required={rest.required}>{label}</FieldLabel>
      <textarea
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={cn(
          controlBase,
          'min-h-[96px] resize-y hover:border-ink-subtle disabled:opacity-60',
          error ? 'border-danger' : 'border-line-strong',
          error ? dangerFocusRing : focusRing,
          className
        )}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-error`} className={cn('mt-1.5 text-xs', helperTone.error)}>{error}</p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className={cn('mt-1.5 text-xs', helperTone.hint)}>{hint}</p>
      ) : null}
    </div>
  );
}

export function Select({
  label,
  options,
  hint,
  error,
  optional,
  id,
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: string[];
  hint?: string;
  error?: string;
  optional?: boolean;
}) {
  const generated = useId();
  const inputId = id || `select-${generated}`;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="w-full">
      <FieldLabel htmlFor={inputId} optional={optional} required={rest.required}>{label}</FieldLabel>
      <div className="relative">
        <select
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            controlBase,
            'appearance-none pr-10 hover:border-ink-subtle disabled:opacity-60',
            error ? 'border-danger' : 'border-line-strong',
            error ? dangerFocusRing : focusRing,
            className
          )}
          defaultValue={rest.defaultValue ?? options[0]}
          {...rest}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {error ? (
        <p id={`${inputId}-error`} className={cn('mt-1.5 text-xs', helperTone.error)}>{error}</p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className={cn('mt-1.5 text-xs', helperTone.hint)}>{hint}</p>
      ) : null}
    </div>
  );
}
