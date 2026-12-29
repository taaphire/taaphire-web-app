/* Shared class helpers for the TaapHire design system. */

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

// Native outline with transparent offset works on any surface (no mismatched offset color).
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
export const dangerFocusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger';
