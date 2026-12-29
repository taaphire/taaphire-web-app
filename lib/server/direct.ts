/**
 * Direct DB fallback handlers (server-only). Maps Go-model-ish DTOs to existing Prisma schema.
 * Used only when BACKEND_URL is unavailable and DATA_FALLBACK=direct-db.
 */
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { sendVerificationEmail, send2FAEmail } from '@/lib/email';
import { issueTalentOtp, verifyTalentOtp } from './talent-otp';
import { Resend } from 'resend';
import type { GatewayResult } from './gateway';

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured');
  return new Resend(apiKey);
}

export async function directCandidateSignup(body: Record<string, unknown>): Promise<GatewayResult> {
  const email = String(body.email || '').trim().toLowerCase();
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const phone = String(body.phone || '').trim();
  const countryCode = String(body.countryCode || '').trim();
  const country = String(body.country || '').trim();
  const firstName = String(body.firstName || '').trim();
  const lastName = String(body.lastName || '').trim();
  const middleName = String(body.middleName || '').trim();
  const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ').trim() || String(body.fullName || '').trim();
  const portfolioUrl = body.portfolioURL ? String(body.portfolioURL) : body.portfolioUrl ? String(body.portfolioUrl) : undefined;
  const linkedinUrl = body.linkedinURL ? String(body.linkedinURL) : body.linkedinUrl ? String(body.linkedinUrl) : undefined;

  if (!email || !username || !password || !phone || !firstName || !lastName || !countryCode) {
    return { ok: false, status: 400, error: 'Missing required fields', source: 'direct-db' };
  }

  const existingUser = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
  if (existingUser) {
    return { ok: false, status: 409, error: existingUser.email === email ? 'An account with this email already exists.' : 'This username is already taken.', source: 'direct-db' };
  }

  const passwordHash = await hashPassword(password);
  const verificationToken = crypto.randomUUID();
  const existingWaitlist = await prisma.waitlist.findUnique({ where: { email } }).catch(() => null);

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        username,
        passwordHash,
        isVerified: false,
        verificationToken,
        referralSource: existingWaitlist ? 'waitlist' : 'organic',
      },
    });
    const profile = await tx.talentProfile.create({
      data: {
        userId: user.id,
        email,
        phone,
        countryCode,
        country: country || null,
        fullName,
        portfolioUrl,
        linkedinUrl,
        profileLevel: 'REGISTERED',
        completionStep: 1,
        completionPercentage: 25,
        skills: existingWaitlist?.skills || [],
        isVerified: true,
        verificationStatus: 'APPROVED',
        trustScore: 50,
        workHistoryScore: 0,
      },
    });
    if (existingWaitlist) {
      await tx.waitlist.update({ where: { email }, data: { talentProfileId: profile.id } }).catch(() => null);
    }
    return { user, profile };
  });

  await sendVerificationEmail(email, verificationToken);
  return { ok: true, status: 201, data: { success: true, message: 'Account created. Check your email to verify your account.' }, source: 'direct-db' };
}

export async function directEmployerSignup(body: Record<string, unknown>): Promise<GatewayResult> {
  const email = String(body.email || '').trim().toLowerCase();
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const companyName = String(body.companyName || '').trim();
  const country = String(body.country || '').trim();
  const companySize = body.companySize ? String(body.companySize) : null;
  const industry = body.industry ? String(body.industry) : null;
  const website = body.website ? String(body.website) : null;
  const taxId = body.taxID ? String(body.taxID) : body.taxId ? String(body.taxId) : null;
  const billingEmail = body.billingEmail ? String(body.billingEmail).trim().toLowerCase() : email;

  if (!email || !username || !password || !companyName || !country) {
    return { ok: false, status: 400, error: 'Missing required fields', source: 'direct-db' };
  }
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) return { ok: false, status: 400, error: 'An account with this email already exists. Please log in instead.', source: 'direct-db' };

  try {
    const passwordHash = await hashPassword(password);
    const newUser = await prisma.user.create({
      data: { email, username, passwordHash, isVerified: true, mfaEnabled: true },
    });
    await prisma.employer.create({
      data: { userId: newUser.id, companyName, companySize, industry, country, website, taxId, billingEmail },
    });
    return { ok: true, status: 201, data: { success: true, message: 'Account created successfully. Please log in to verify your identity.' }, source: 'direct-db' };
  } catch (error: unknown) {
    const err = error as { code?: string; meta?: { target?: string[] } } | null;
    if (err?.code === 'P2002') {
      const target = err.meta?.target?.[0] || 'field';
      return { ok: false, status: 400, error: `This ${target} is already taken. Please choose a different one.`, source: 'direct-db' };
    }
    return { ok: false, status: 500, error: 'Failed to create employer account', source: 'direct-db' };
  }
}

export async function directLogin(body: Record<string, unknown>): Promise<GatewayResult> {
  const identifier = String(body.identifier || body.email || '').trim();
  const password = String(body.password || '');
  if (!identifier || !password) return { ok: false, status: 400, error: 'Email/username and password are required', source: 'direct-db' };

  const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier }, { username: identifier }] } });
  if (!user) return { ok: false, status: 401, error: 'Invalid email/username or password', source: 'direct-db' };

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) return { ok: false, status: 401, error: 'Invalid email/username or password', source: 'direct-db' };
  if (!user.isVerified) return { ok: false, status: 403, error: 'Please verify your email first. Check your inbox for the verification link.', source: 'direct-db' };

  const mfaCode = await issueTalentOtp(user.id);
  await send2FAEmail(user.email, mfaCode);
  return { ok: true, status: 200, data: { success: true, requiresMFA: true, email: user.email, message: 'MFA code sent to your email' }, source: 'direct-db' };
}

export async function directEmployerLogin(body: Record<string, unknown>): Promise<GatewayResult> {
  const email = String(body.email || body.identifier || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return { ok: false, status: 400, error: 'Email and password are required', source: 'direct-db' };

  const user = await prisma.user.findUnique({ where: { email }, include: { employer: true } });
  if (!user || !user.employer) return { ok: false, status: 401, error: 'Invalid credentials', source: 'direct-db' };
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { ok: false, status: 401, error: 'Invalid credentials', source: 'direct-db' };

  if (user.mfaEnabled) {
    const mfaCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);
    await prisma.user.update({ where: { id: user.id }, data: { mfaCode, mfaCodeExpiry: expiry, lastLoginAt: new Date() } });
    await getResend().emails.send({
      from: 'TaapHire Employer <noreply@support.taaphire.com>',
      to: [user.email],
      subject: 'Your Employer Portal Verification Code',
      html: `<div style="font-family: sans-serif; line-height: 1.6;"><h2 style="color: #0D9488;">Employer Portal Verification</h2><p>Your verification code is: <strong style="font-size: 24px; letter-spacing: 4px;">${mfaCode}</strong></p><p>This code expires in 10 minutes.</p></div>`,
    });
    return { ok: true, status: 200, data: { requiresMfa: true, email: user.email }, source: 'direct-db' };
  }

  return { ok: true, status: 200, data: { success: true, employerId: user.employer.id }, source: 'direct-db' };
}

export async function directMfaVerify(body: Record<string, unknown>): Promise<GatewayResult> {
  const email = String(body.email || '').trim().toLowerCase();
  const mfaCode = String(body.mfaCode || '').trim();
  if (!email || !mfaCode) return { ok: false, status: 400, error: 'Email and MFA code are required', source: 'direct-db' };
  const result = await verifyTalentOtp(email, mfaCode);
  if (!result.ok) return { ok: false, status: result.status, error: result.error, source: 'direct-db' };
  return {
    ok: true,
    status: 200,
    data: { success: true, session: { userId: result.user.id, email: result.user.email, username: result.user.username }, message: 'Login successful' },
    source: 'direct-db',
  };
}
