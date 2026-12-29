'use client';

import { useEffect, useState, type RefObject } from 'react';

/** Tracks a sliding highlight pill across selectable items marked with data-slide-item / data-slide-active. */
export function useSlideIndicator(containerRef: RefObject<HTMLElement | null>, activeKey: string | number) {
  const [pos, setPos] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const active = container.querySelector<HTMLElement>('[data-slide-active="true"]');
      if (!active) return;
      const c = container.getBoundingClientRect();
      const a = active.getBoundingClientRect();
      if (!c.width || !a.width) return; // container hidden (e.g., mobile nav)
      const next = {
        left: a.left - c.left,
        top: a.top - c.top,
        width: a.width,
        height: a.height,
        ready: true,
      };
      setPos((prev) =>
        prev.ready &&
        Math.abs(prev.left - next.left) < 0.5 &&
        Math.abs(prev.top - next.top) < 0.5 &&
        Math.abs(prev.width - next.width) < 0.5 &&
        Math.abs(prev.height - next.height) < 0.5
          ? prev
          : next
      );
    };

    // Measure now, after layout, and after fonts settle.
    measure();
    const raf = requestAnimationFrame(() => {
      measure();
      setAnimate(true);
    });
    const t = window.setTimeout(measure, 60);
    const fontsReady = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts?.ready;
    if (fontsReady && typeof (fontsReady as Promise<unknown>).then === 'function') {
      (fontsReady as Promise<unknown>).then(() => measure()).catch(() => {});
    }
    window.addEventListener('resize', measure);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(container);
      container.querySelectorAll('[data-slide-item]').forEach((el) => ro.observe(el));
    }
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [containerRef, activeKey]);

  const visible = pos.ready && pos.width > 0 && pos.height > 0;
  return { ...pos, ready: visible, animate: animate && visible };
}
