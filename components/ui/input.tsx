'use client';

import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, value, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          // ✅ Safely defaults to empty string to prevent "uncontrolled to controlled" warning
          value={value ?? ''} 
          className={cn(
            'w-full px-4 py-3 bg-navy-950 border rounded-lg text-white placeholder-gray-600',
            'focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all duration-200',
            error
              ? 'border-red-600 focus:border-red-600'
              : 'border-gray-800 focus:border-teal-500',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="mt-2 text-sm text-red-500">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-2 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';