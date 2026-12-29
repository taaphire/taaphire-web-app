/**
 * Validates a `redirect` query parameter so login pages never send users to
 * external/phishing URLs (`https://...`, `//...`) or another audience's workspace
 * (which middleware would immediately bounce back to login).
 */
export function safeLoginRedirect(
  raw: string | null | undefined,
  fallback: string,
  allowedPrefix?: string,
): string {
  if (!raw) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback;

  if (allowedPrefix) {
    if (raw !== allowedPrefix && !raw.startsWith(`${allowedPrefix}/`) && !raw.startsWith(`${allowedPrefix}?`)) {
      return fallback;
    }
  }

  return raw;
}
