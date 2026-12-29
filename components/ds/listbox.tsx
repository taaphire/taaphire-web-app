'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useOverlayPosition } from './use-overlay-position';
import { cn, focusRing } from './utils';

export function Listbox({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}) {
  const uid = useId();
  const triggerId = `${uid}-trigger`;
  const listId = `${uid}-listbox`;
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const close = (returnFocus = false) => {
    const active = document.activeElement;
    const focusInside = !!(active && listRef.current?.contains(active));
    setOpen(false);
    // Never leave focus inside an aria-hidden/inert listbox when dismissed.
    if (returnFocus || focusInside) triggerRef.current?.focus();
  };

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };

  // Move focus to the active option when opening.
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => optionRefs.current[activeIndex]?.focus());
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => () => {
    if (pickTimer.current) clearTimeout(pickTimer.current);
  }, []);

  const position = useOverlayPosition({ open, rootRef, panelRef: listRef });

  const pick = (item: string) => {
    // animate the clicked item out, then commit selection and close progressively
    setChoosing(item);
    pickTimer.current = setTimeout(() => {
      onChange(item);
      setOpen(false);
      setChoosing(null);
      triggerRef.current?.focus();
    }, 180);
  };

  const move = (next: number) => {
    const wrapped = (next + options.length) % options.length;
    setActiveIndex(wrapped);
    optionRefs.current[wrapped]?.focus();
  };

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openMenu();
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      close(true);
    }
  };

  const onListKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(activeIndex + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(activeIndex - 1); }
    else if (e.key === 'Home') { e.preventDefault(); move(0); }
    else if (e.key === 'End') { e.preventDefault(); move(options.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') { close(false); }
  };

  return (
    <div ref={rootRef} className={cn('relative inline-block text-left', className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-label={label}
        className={cn(
          'inline-flex min-h-[44px] items-center gap-2 rounded-control border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle',
          focusRing
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="min-w-[9ch] text-left">{value}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn('ml-auto transition-transform duration-200', open && 'rotate-180')}>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {/* Progressive listbox: overlays in front (absolute), smooth opacity/scale/translate (no layout push) */}
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-labelledby={triggerId}
        aria-hidden={!open}
        inert={!open}
        onKeyDown={onListKeyDown}
        style={position.style}
        className={cn(
          'absolute z-50 w-56 overflow-y-auto rounded-panel border border-line bg-surface p-1.5 shadow-lg',
          position.side === 'bottom' ? 'top-[calc(100%+8px)] origin-top-left' : 'bottom-[calc(100%+8px)] origin-bottom-left',
          'transition-[opacity,transform] duration-200 ease-out',
          open && 'will-change-transform',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : cn('pointer-events-none scale-[0.96] opacity-0', position.side === 'bottom' ? '-translate-y-2' : 'translate-y-2')
        )}
      >
        {options.map((item, i) => {
          const isSelected = item === value;
          const isChoosing = choosing === item;
          return (
            <button
              key={item}
              ref={(el) => { optionRefs.current[i] = el; }}
              type="button"
              role="option"
              aria-selected={isSelected}
              tabIndex={open && activeIndex === i ? 0 : -1}
              className={cn(
                'flex w-full items-center justify-between rounded-item px-3 py-2.5 text-left text-sm transition-[background-color,color,transform,opacity] duration-200 ease-out',
                focusRing,
                isSelected
                  ? 'bg-brand-soft text-brand-ink'
                  : 'text-ink hover:bg-surface-subtle',
                activeIndex === i && open && !isSelected && 'bg-surface-subtle',
                // "animate out what is clicked": the chosen item slides/fades out before the listbox closes
                isChoosing ? 'translate-x-2 opacity-0' : (open ? 'translate-x-0 opacity-100' : 'translate-x-0 opacity-0')
              )}
              style={{ transitionDelay: open && !choosing ? `${i * 25}ms` : '0ms' }}
              onClick={() => pick(item)}
              onMouseEnter={() => setActiveIndex(i)}
            >
              <span>{item}</span>
              <span className={cn('inline-flex h-4 w-4 items-center justify-center transition-[transform,opacity] duration-200', isSelected || isChoosing ? 'scale-100 opacity-100' : 'scale-75 opacity-0')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5l4 4 10-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
