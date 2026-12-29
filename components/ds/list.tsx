'use client';

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useSlideIndicator } from './use-slide-indicator';
import { cn, focusRing } from './utils';

/** Generic list row for candidates, jobs, and settings entries. */
export function ListItem({
  leading,
  title,
  description,
  meta,
  trailing,
  selected,
  onClick,
  className,
}: {
  leading?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const content = (
    <>
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
        {description && <p className="mt-0.5 truncate text-xs text-ink-muted">{description}</p>}
      </div>
      {meta && <div className="shrink-0 text-xs text-ink-subtle">{meta}</div>}
      {trailing && <div className="shrink-0">{trailing}</div>}
    </>
  );

  const base = cn(
    'flex items-center gap-3 rounded-control border px-4 py-3 text-left transition-[background-color,border-color] duration-200 ease-out',
    selected ? 'border-brand-strong bg-brand-soft' : 'border-line bg-surface',
    onClick && cn('w-full hover:bg-surface-subtle', focusRing),
    className
  );

  return onClick ? (
    <button type="button" aria-pressed={selected} onClick={onClick} className={base}>
      {content}
    </button>
  ) : (
    <div className={base}>{content}</div>
  );
}

/** Semantic table wrapper with consistent surface, borders, and horizontal scroll on mobile. */
export function DataTable({
  columns,
  rows,
  caption,
  className,
}: {
  columns: string[];
  rows: ReactNode[][];
  caption?: string;
  className?: string;
}) {
  return (
    <div className={cn('overflow-x-auto rounded-surface border border-line bg-surface', className)}>
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-line bg-surface-subtle">
            {columns.map((col) => (
              <th key={col} scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="border-b border-line last:border-b-0 hover:bg-surface-subtle">
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-3 text-ink">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const slidingPill =
  'pointer-events-none absolute left-0 top-0 rounded-item transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform';

/** Accessible tabs: arrow/Home/End keyboard navigation, roving tabindex, sliding selection pill. */
export function Tabs({
  items,
  value,
  onChange,
  label = 'Sections',
  className,
}: {
  items: Array<{ label: string; content: ReactNode }>;
  value: string;
  onChange: (label: string) => void;
  label?: string;
  className?: string;
}) {
  const uid = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, items.findIndex((i) => i.label === value));
  const slide = useSlideIndicator(listRef, activeIndex);

  const move = (next: number) => {
    const wrapped = (next + items.length) % items.length;
    onChange(items[wrapped].label);
    refs.current[wrapped]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(activeIndex + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(activeIndex - 1); }
    else if (e.key === 'Home') { e.preventDefault(); move(0); }
    else if (e.key === 'End') { e.preventDefault(); move(items.length - 1); }
  };

  return (
    <div className={className}>
      <div ref={listRef} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="relative flex gap-1 rounded-control border border-line bg-surface-subtle p-1">
        {slide.ready && (
          <span
            aria-hidden="true"
            className={cn(slidingPill, 'border border-line bg-surface shadow-sm', !slide.animate && 'transition-none')}
            style={{
              transform: `translate(${slide.left}px, ${slide.top}px)`,
              width: `${slide.width}px`,
              height: `${slide.height}px`,
            }}
          />
        )}
        {items.map((item, i) => {
          const active = item.label === value;
          return (
            <button
              key={item.label}
              ref={(el) => { refs.current[i] = el; }}
              data-slide-item
              data-slide-active={active}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-selected={active}
              aria-controls={`${uid}-panel-${i}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(item.label)}
              className={cn(
                'relative z-10 min-h-[38px] flex-1 rounded-item px-3 py-2 text-sm font-medium transition-colors duration-200 ease-out',
                focusRing,
                active ? 'text-ink' : 'text-ink-muted hover:text-ink'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, i) => (
        <div
          key={item.label}
          role="tabpanel"
          id={`${uid}-panel-${i}`}
          aria-labelledby={`${uid}-tab-${i}`}
          hidden={item.label !== value}
          className="mt-3 rounded-surface border border-line bg-surface p-4 text-sm leading-6 text-ink-muted"
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}

/** Accessible pagination with a sliding current-page highlight and disabled boundaries. */
export function Pagination({
  page,
  pageCount,
  onChange,
  className,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  const numbersRef = useRef<HTMLSpanElement | null>(null);
  const slide = useSlideIndicator(numbersRef, page);
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const btn = 'inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-control border px-3 text-sm font-medium transition-[background-color,border-color,color] duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <nav aria-label="Pagination" className={cn('flex flex-wrap items-center gap-1.5', className)}>
      <button type="button" className={cn(btn, 'border-line-strong bg-surface text-ink hover:bg-surface-subtle', focusRing)} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span ref={numbersRef} className="relative inline-flex flex-wrap items-center gap-1.5">
        {slide.ready && (
          <span
            aria-hidden="true"
            className={cn(slidingPill, 'rounded-control bg-brand-strong', !slide.animate && 'transition-none')}
            style={{
              transform: `translate(${slide.left}px, ${slide.top}px)`,
              width: `${slide.width}px`,
              height: `${slide.height}px`,
            }}
          />
        )}
        {pages.map((p) => (
          <button
            key={p}
            data-slide-item
            data-slide-active={p === page}
            type="button"
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              btn,
              'relative z-10',
              p === page ? 'border-transparent text-white hover:bg-transparent' : 'border-line-strong bg-surface text-ink hover:bg-surface-subtle',
              focusRing
            )}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ))}
      </span>
      <button type="button" className={cn(btn, 'border-line-strong bg-surface text-ink hover:bg-surface-subtle', focusRing)} disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
