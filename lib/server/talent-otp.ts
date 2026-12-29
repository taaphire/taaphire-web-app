import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

/**
 * Talent login OTP storage with expiry and attempt limiting.
 *
 * Uses existing, otherwise-unused User columns so no DB migration is required:
 * - `twoFactorToken`  -> `${otp}:${failedAttempts}` (e.g. "123456:0")
 * - `twoFactorExpires` -> expiry timestamp (10 minutes, matching the 2FA email)
 *
 * Kept separate from `mfaCode`/`mfaCodeExpiry` (employer MFA) so talent and employer
 * logins never overwrite each other's codes. Legacy `mfaSecret` OTPs are cleared
 * on issue/consume so previously stored non-expiring codes cannot be reused.
 */
export const TALENT_OTP_TTL_MS = 10 * 60 * 1000;
export const TALENT_OTP_MAX_ATTEMPTS = 5;

const MAX_CONCURRENT_RETRIES = 5;
const TOKEN_PATTERN = /^(\d{6}):(\d+)$/;

export type TalentOtpVerifyResult =
  | { ok: true; user: { id: string; email: string; username: string } }
  | { ok: false; status: number; error: string };

export async function issueTalentOtp(userId: string): Promise<string> {
  const otp = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = new Date(Date.now() + TALENT_OTP_TTL_MS);

  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorToken: `${otp}:0`,
      twoFactorExpires: expiresAt,
      mfaSecret: null,
      lastLoginAt: new Date(),
    },
  });

  return otp;
}

function clearCurrentOtp(userId: string, expectedRaw: string) {
  return prisma.user.updateMany({
    where: { id: userId, twoFactorToken: expectedRaw },
    data: { twoFactorToken: null, twoFactorExpires: null },
  });
}

export async function verifyTalentOtp(emailInput: string, codeInput: string): Promise<TalentOtpVerifyResult> {
  const email = String(emailInput || '').trim().toLowerCase();
  const code = String(codeInput || '').trim();

  if (!email || !/^\d{6}$/.test(code)) {
    return { ok: false, status: 400, error: 'Email and a 6-digit MFA code are required' };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, username: true },
  });
  if (!user) {
    return { ok: false, status: 401, error: 'Invalid or expired MFA code' };
  }

  for (let attempt = 0; attempt < MAX_CONCURRENT_RETRIES; attempt++) {
    const state = await prisma.user.findUnique({
      where: { id: user.id },
      select: { twoFactorToken: true, twoFactorExpires: true },
    });

    const raw = state?.twoFactorToken ?? null;
    const expiresAt = state?.twoFactorExpires ?? null;

    if (!raw || !expiresAt) {
      return { ok: false, status: 400, error: 'No verification code found. Please log in again to request a new code.' };
    }

    const match = TOKEN_PATTERN.exec(raw);
    if (!match) {
      const cleared = await clearCurrentOtp(user.id, raw);
      if (cleared.count === 0) continue;
      return { ok: false, status: 400, error: 'No verification code found. Please log in again to request a new code.' };
    }

    const storedCode = match[1];
    const failedAttempts = Number(match[2]);

    if (Date.now() > expiresAt.getTime()) {
      const cleared = await clearCurrentOtp(user.id, raw);
      if (cleared.count === 0) continue;
      return {
        ok: false,
        status: 401,
        error: 'Verification code has expired. Please log in again to request a new code.',
      };
    }

    if (failedAttempts >= TALENT_OTP_MAX_ATTEMPTS) {
      const cleared = await clearCurrentOtp(user.id, raw);
      if (cleared.count === 0) continue;
      return {
        ok: false,
        status: 429,
        error: 'Too many incorrect attempts. Please log in again to request a new code.',
      };
    }

    const codeMatches =
      storedCode.length === code.length &&
      crypto.timingSafeEqual(Buffer.from(storedCode), Buffer.from(code));

    if (codeMatches) {
      const consumed = await prisma.user.updateMany({
        where: { id: user.id, twoFactorToken: raw },
        data: { twoFactorToken: null, twoFactorExpires: null, mfaSecret: null },
      });
      if (consumed.count !== 1) continue;
      return { ok: true, user };
    }

    const nextAttempts = failedAttempts + 1;
    if (nextAttempts >= TALENT_OTP_MAX_ATTEMPTS) {
      const locked = await clearCurrentOtp(user.id, raw);
      if (locked.count !== 1) continue;
      return {
        ok: false,
        status: 429,
        error: 'Too many incorrect attempts. Please log in again to request a new code.',
      };
    }

    const updated = await prisma.user.updateMany({
      where: { id: user.id, twoFactorToken: raw },
      data: { twoFactorToken: `${storedCode}:${nextAttempts}` },
    });
    if (updated.count !== 1) continue;

    const remaining = TALENT_OTP_MAX_ATTEMPTS - nextAttempts;
    return {
      ok: false,
      status: 401,
      error: `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    };
  }

  return { ok: false, status: 409, error: 'Verification is busy. Please try again.' };
}
