import { Badge } from './badge';
import { cn, focusRing } from './utils';

export function SelectableCard({
  title,
  body,
  meta,
  selected = false,
  onSelect,
  className,
}: {
  title: string;
  body: string;
  meta: string;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'group block w-full rounded-surface border bg-surface p-5 text-left shadow-sm transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0',
        focusRing,
        selected ? 'border-brand-strong ring-1 ring-brand-strong' : 'border-line',
        className
      )}
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">{meta}</p>
        <span className="mt-2 block text-base font-semibold text-ink">{title}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-ink-muted">{body}</p>
      <div className="mt-4 flex items-center gap-2">
        <Badge tone={selected ? 'primary' : 'neutral'}>{selected ? 'Selected' : 'Default'}</Badge>
        <Badge tone="neutral">Responsive</Badge>
      </div>
    </button>
  );
}
