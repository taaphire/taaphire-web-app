'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { FourDotLoader, SkeletonCard, type BadgeTone } from '@/components/ds';
import { useSlideIndicator } from '@/components/ds/use-slide-indicator';
import { cn, focusRing } from '@/components/ds/utils';

/* Purely presentational building blocks for talent, employer, and admin dashboards.
   They own no business logic and render no tab panels — conditional panels stay in the pages. */

export const surfaceClass = 'rounded-surface border border-line bg-surface shadow-sm';

export const controlClass = cn(
  'min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-[border-color,box-shadow,background-color] duration-200 ease-out',
  'border-line-strong hover:border-ink-subtle disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-subtle',
  focusRing
);

export const labelClass = 'mb-1.5 block text-sm font-medium text-ink';

export function statusTone(status?: string | null): BadgeTone {
  switch (status) {
    case 'ACTIVE':
    case 'CONFIRMED':
    case 'PUBLISHED':
    case 'FUNDED':
    case 'APPROVED':
    case 'COMPLETED':
      return 'success';
    case 'PENDING':
    case 'PENDING_ACCEPTANCE':
    case 'CHANGES_REQUESTED':
    case 'FUNDING_PENDING':
    case 'RESCHEDULED':
      return 'warning';
    case 'NOT_SELECTED':
    case 'FAILED':
    case 'CANCELLED':
    case 'REJECTED':
    case 'TERMINATED':
    case 'DECLINED':
    case 'NO_SHOW':
      return 'danger';
    case 'SCHEDULED':
    case 'PROCESSING':
    case 'REFUNDED':
      return 'info';
    default:
      return 'neutral';
  }
}

export interface SlidingTabItem {
  id: string;
  label: string;
  badge?: ReactNode;
  dot?: boolean;
}

/** DS sliding-pill segmented control keyed by item id. Renders no tab panels. */
export function SlidingTabs({
  items,
  value,
  onChange,
  label = 'Dashboard sections',
  variant = 'outline',
  fullWidth = false,
  className,
}: {
  items: SlidingTabItem[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  variant?: 'outline' | 'solid';
  fullWidth?: boolean;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slide = useSlideIndicator(listRef, value);
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === value));

  const move = (next: number) => {
    if (!items.length) return;
    const wrapped = (next + items.length) % items.length;
    onChange(items[wrapped].id);
    itemRefs.current[wrapped]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!items.length) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); move(activeIndex + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(activeIndex - 1); }
    else if (e.key === 'Home') { e.preventDefault(); move(0); }
    else if (e.key === 'End') { e.preventDefault(); move(items.length - 1); }
  };

  return (
    <div className={cn('overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}>
      <div
        ref={listRef}
        role="group"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          'relative flex items-center gap-1 rounded-control border border-line bg-surface-subtle p-1',
          fullWidth ? 'w-full' : 'w-max min-w-full'
        )}
      >
        {slide.ready && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute left-0 top-0 rounded-item transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
              variant === 'solid' ? 'bg-brand-strong shadow-sm' : 'border border-line bg-surface shadow-sm',
              !slide.animate && 'transition-none'
            )}
            style={{
              transform: `translate(${slide.left}px, ${slide.top}px)`,
              width: `${slide.width}px`,
              height: `${slide.height}px`,
            }}
          />
        )}
        {items.map((item, index) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              ref={(el) => { itemRefs.current[index] = el; }}
              type="button"
              data-slide-item
              data-slide-active={active}
              aria-pressed={active}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => onChange(item.id)}
              className={cn(
                'relative z-10 inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-item px-3.5 py-2 text-sm font-medium transition-colors duration-200 ease-out',
                focusRing,
                active
                  ? variant === 'solid'
                    ? cn('text-white', !slide.ready && 'bg-brand-strong')
                    : 'text-ink'
                  : 'text-ink-muted hover:text-ink'
              )}
            >
              <span>{item.label}</span>
              {item.badge}
              {item.dot && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** DS loading state combining FourDotLoader with SkeletonCard placeholders. */
export function DashboardLoading({ label = 'Loading', cards = 2 }: { label?: string; cards?: number }) {
  return (
    <div className="space-y-6 py-6">
      <div className="flex justify-center py-4">
        <FourDotLoader label={label} />
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: cards }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}
    </div>
  );
}
