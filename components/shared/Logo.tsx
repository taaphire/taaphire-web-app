'use client';

import Image from 'next/image';
import { useSyncExternalStore } from 'react';
import { useTheme } from '@/components/shared/theme-provider';
import { cn } from '@/components/ds';

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

const widthBySize = {
  sm: 'w-[115px] sm:w-[135px]',
  md: 'w-[135px] sm:w-[160px]',
  lg: 'w-[160px] sm:w-[200px]',
} as const;

export function Logo({ className = '', size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const { resolvedTheme } = useTheme();
  // Hydration-safe mount check, matching DS ThemeSwitch.
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const current = mounted ? resolvedTheme : 'dark';
  const src = current === 'dark' ? '/TaapHire-Logo-Dark-BG.png' : '/TaapHire-Logo-Light-BG.png';

  return (
    <Image
      src={src}
      alt="TaapHire"
      width={759}
      height={329}
      priority
      className={cn('h-auto object-contain', widthBySize[size], className)}
    />
  );
}
