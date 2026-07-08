'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-teal-950/50 text-teal-400 border border-teal-800/50',
        secondary: 'bg-orange-950/50 text-orange-400 border border-orange-800/50',
        success: 'bg-green-950/50 text-green-400 border border-green-800/50',
        warning: 'bg-amber-950/50 text-amber-400 border border-amber-800/50',
        error: 'bg-red-950/50 text-red-400 border border-red-800/50',
        outline: 'border border-gray-700 text-gray-300',
        premium: 'bg-amber-950/50 text-amber-400 border border-amber-600/50',
        verified: 'bg-teal-950/50 text-teal-400 border border-teal-600/50',
      },
      size: {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-3 py-1 text-xs',
        lg: 'px-4 py-1.5 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <div
        className={cn(badgeVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';