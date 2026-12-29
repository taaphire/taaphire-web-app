'use client';

import { useEffect, useState, type CSSProperties, type RefObject } from 'react';

/** Shifts/flips an absolute overlay so it stays inside the viewport on small screens and near edges. */
export function useOverlayPosition({
  open,
  rootRef,
  panelRef,
  gap = 8,
}: {
  open: boolean;
  rootRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  gap?: number;
}): { side: 'bottom' | 'top'; style: CSSProperties } {
  const [pos, setPos] = useState<{ left: number; side: 'bottom' | 'top' }>({ left: 0, side: 'bottom' });

  useEffect(() => {
    if (!open) return;
    const measure = () => {
      const root = rootRef.current;
      const panel = panelRef.current;
      if (!root || !panel) return;
      const r = root.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      const margin = 8;

      // Prefer aligning to the trigger's left edge, then shift left just enough to fit.
      const maxLeftDelta = Math.min(0, window.innerWidth - margin - p.width - r.left);
      const minLeftDelta = margin - r.left;
      const left = Math.max(minLeftDelta, maxLeftDelta);

      // Flip above the trigger when there isn't room below but there is room above.
      const spaceBelow = window.innerHeight - margin - r.bottom - gap;
      const spaceAbove = r.top - margin - gap;
      const side = p.height > spaceBelow && spaceAbove > spaceBelow ? 'top' : 'bottom';

      setPos((prev) => (prev.left === left && prev.side === side ? prev : { left, side }));
    };

    const raf = requestAnimationFrame(measure);
    const settle = setTimeout(measure, 80); // catch scroll caused by focus moving into the panel
    const ro = typeof ResizeObserver !== 'undefined' && panelRef.current ? new ResizeObserver(measure) : null;
    if (ro && panelRef.current) ro.observe(panelRef.current);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, rootRef, panelRef, gap]);

  return {
    side: pos.side,
    style: { left: pos.left, maxWidth: 'calc(100vw - 16px)', maxHeight: 'calc(100vh - 16px)' },
  };
}
