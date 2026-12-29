import type { ReactNode } from 'react';
import { cn } from './utils';

export type AvatarTone = 'brand' | 'accent' | 'neutral';

const tones: Record<AvatarTone, string> = {
  brand: 'bg-brand-soft text-brand-ink border-brand-line',
  accent: 'bg-accent-soft text-accent-ink border-accent-line',
  neutral: 'bg-surface-subtle text-ink-muted border-line',
};

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
}

export function Avatar({
  name,
  src,
  size = 'md',
  tone = 'brand',
  className,
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: AvatarTone;
  className?: string;
}) {
  const dims = size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-12 w-12 text-base' : 'h-10 w-10 text-sm';
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border font-semibold', dims, tones[tone], className)}
      aria-hidden="true"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

/** Compact identity chip for people, clients, and account headers. */
export function UserChip({
  name,
  subtitle,
  src,
  tone,
  trailing,
  className,
}: {
  name: string;
  subtitle?: string;
  src?: string;
  tone?: AvatarTone;
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('inline-flex min-w-0 items-center gap-2.5 rounded-control border border-line bg-surface px-3 py-2', className)}>
      <Avatar name={name} src={src} size="sm" tone={tone} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{name}</p>
        {subtitle && <p className="truncate text-xs text-ink-subtle">{subtitle}</p>}
      </div>
      {trailing && <div className="ml-auto shrink-0">{trailing}</div>}
    </div>
  );
}
