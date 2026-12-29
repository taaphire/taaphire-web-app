'use client';

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useSlideIndicator } from './use-slide-indicator';
import { cn, focusRing } from './utils';

export interface NavLinkItem {
  label: string;
  href?: string;
}

/** Responsive nav bar: inline links on desktop, overlay menu on mobile. No underline. */
export function NavBar({
  brand = 'TaapHire',
  links,
  actions,
  activeLabel,
  onNavigate,
  className,
}: {
  brand?: string;
  links: NavLinkItem[];
  actions?: ReactNode;
  activeLabel?: string;
  onNavigate?: (label: string) => void;
  className?: string;
}) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);
  const slide = useSlideIndicator(desktopNavRef, activeLabel ?? '');

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    // Move focus into the opened overlay, and prevent page scroll while it is open on mobile.
    const raf = requestAnimationFrame(() => firstLinkRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    if (window.matchMedia('(max-width: 767px)').matches) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const handleLink = (e: MouseEvent, label: string, href?: string) => {
    if (!href || href.startsWith('#')) e.preventDefault();
    onNavigate?.(label);
    setOpen(false);
  };

  const linkClasses = (isActive: boolean, mobile: boolean) =>
    cn(
      'rounded-item font-medium transition-[color,background-color,transform,padding,opacity] duration-200 ease-out active:scale-[0.99]',
      focusRing,
      mobile ? 'px-3 py-2.5 text-sm' : 'px-3 py-2 text-sm',
      isActive
        ? 'bg-surface-subtle text-ink shadow-sm'
        : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
    );

  return (
    <div ref={rootRef} className={cn('relative rounded-surface border border-line bg-surface', className)}>
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-strong text-sm font-bold text-white">T</div>
          <span className="text-sm font-semibold tracking-tight text-ink">{brand}</span>
        </div>
        <nav ref={desktopNavRef} className="relative hidden md:flex items-center gap-1 rounded-control p-1" aria-label="Primary">
          {slide.ready && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute left-0 top-0 rounded-item bg-surface-subtle shadow-sm transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
                !slide.animate && 'transition-none'
              )}
              style={{
                transform: `translate(${slide.left}px, ${slide.top}px)`,
                width: `${slide.width}px`,
                height: `${slide.height}px`,
              }}
            />
          )}
          {links.map((l) => {
            const isActive = activeLabel === l.label;
            return (
              <a
                key={l.label}
                data-slide-item
                data-slide-active={isActive}
                href={l.href ?? '#nav'}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLink(e, l.label, l.href)}
                className={cn(
                  'relative z-10 rounded-item font-medium transition-[color,transform,padding,opacity] duration-200 ease-out active:scale-[0.99]',
                  focusRing,
                  'px-3 py-2 text-sm',
                  isActive ? 'text-ink' : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
                )}
              >
                {l.label}
              </a>
            );
          })}
        </nav>
        {actions && <div className="hidden md:flex items-center gap-2">{actions}</div>}
        <button
          ref={burgerRef}
          className={cn('inline-flex h-10 w-10 items-center justify-center rounded-control border border-line-strong text-ink transition-[background-color,transform] duration-200 active:scale-95 md:hidden hover:bg-surface-subtle', focusRing)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative h-5 w-5" aria-hidden="true">
            <span className={cn('absolute left-0 top-[3px] h-[1.8px] w-5 rounded-full bg-current transition-[transform,opacity,top] duration-200 ease-out', open && 'top-[9px] rotate-45')} />
            <span className={cn('absolute left-0 top-[9px] h-[1.8px] w-5 rounded-full bg-current transition-[transform,opacity] duration-200 ease-out', open && 'opacity-0 scale-x-0')} />
            <span className={cn('absolute left-0 top-[15px] h-[1.8px] w-5 rounded-full bg-current transition-[transform,opacity,top] duration-200 ease-out', open && 'top-[9px] -rotate-45')} />
          </span>
        </button>
      </div>

      {/* Mobile menu overlays in front (does not expand/push the section) */}
      <div
        id={menuId}
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'absolute left-3 right-3 top-[calc(100%+8px)] z-40 rounded-surface border bg-surface p-3 shadow-lg md:hidden',
          'origin-top transition-[opacity,transform] duration-200 ease-out',
          open && 'will-change-transform',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100 border-line'
            : 'pointer-events-none -translate-y-2 scale-[0.98] opacity-0 border-line'
        )}
      >
        <nav className="flex flex-col gap-1" aria-label="Mobile primary">
          {links.map((l, i) => {
            const isActive = activeLabel === l.label;
            return (
              <a
                key={l.label}
                ref={i === 0 ? firstLinkRef : undefined}
                href={l.href ?? '#nav'}
                aria-current={isActive ? 'page' : undefined}
                tabIndex={open ? 0 : -1}
                onClick={(e) => handleLink(e, l.label, l.href)}
                className={cn(
                  linkClasses(isActive, true),
                  !isActive && 'hover:pl-4',
                  open ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1'
                )}
                style={{ transitionDelay: open ? `${i * 35}ms` : '0ms' }}
              >
                {l.label}
              </a>
            );
          })}
        </nav>
        {actions && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="[&>button]:w-full">{actions}</div>
          </div>
        )}
      </div>
    </div>
  );
}
