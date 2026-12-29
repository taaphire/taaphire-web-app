/** Lightweight runtime validation (no extra deps). Use before sending to gateway. */

export type ValidationResult<T> =
  | { ok: true; data: T; errors: {} }
  | { ok: false; data?: undefined; errors: Record<string, string> };

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isNonEmptyString(v: unknown, min = 1): v is string {
  return typeof v === 'string' && v.trim().length >= min;
}

export function validateLogin(input: unknown): ValidationResult<{ identifier: string; password: string }> {
  const errors: Record<string, string> = {};
  const i = (input ?? {}) as Record<string, unknown>;
  const identifier = typeof i.identifier === 'string' ? i.identifier.trim() : '';
  const password = typeof i.password === 'string' ? i.password : '';
  if (!identifier) errors.identifier = 'Email or username is required.';
  if (!password) errors.password = 'Password is required.';
  if (password && password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { identifier, password }, errors: {} };
}

export function validateMfa(input: unknown): ValidationResult<{ email: string; mfaCode: string }> {
  const errors: Record<string, string> = {};
  const i = (input ?? {}) as Record<string, unknown>;
  const email = typeof i.email === 'string' ? i.email.trim().toLowerCase() : '';
  const mfaCode = typeof i.mfaCode === 'string' ? i.mfaCode.trim() : '';
  if (!emailRe.test(email)) errors.email = 'A valid email is required.';
  if (!/^\d{6}$/.test(mfaCode)) errors.mfaCode = 'Enter the 6-digit verification code.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { email, mfaCode }, errors: {} };
}

export function validateCandidateSignup(input: unknown): ValidationResult<{
  email: string; username: string; password: string; firstName: string; lastName: string;
  middleName?: string; phone: string; countryCode: string; country?: string; portfolioURL?: string;
}> {
  const errors: Record<string, string> = {};
  const i = (input ?? {}) as Record<string, unknown>;
  const email = typeof i.email === 'string' ? i.email.trim().toLowerCase() : '';
  const username = typeof i.username === 'string' ? i.username.trim() : '';
  const password = typeof i.password === 'string' ? i.password : '';
  const firstName = typeof i.firstName === 'string' ? i.firstName.trim() : '';
  const lastName = typeof i.lastName === 'string' ? i.lastName.trim() : '';
  const phone = typeof i.phone === 'string' ? i.phone.trim() : '';
  const countryCode = typeof i.countryCode === 'string' ? i.countryCode.trim() : '';
  const country = typeof i.country === 'string' ? i.country.trim() : '';
  const portfolioURL = typeof i.portfolioURL === 'string' ? i.portfolioURL.trim() : '';
  const middleName = typeof i.middleName === 'string' ? i.middleName.trim() : '';

  if (!emailRe.test(email)) errors.email = 'A valid work email is required.';
  if (username.length < 3) errors.username = 'Username must be at least 3 characters.';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (!firstName) errors.firstName = 'First name is required.';
  if (!lastName) errors.lastName = 'Last name is required.';
  if (!phone) errors.phone = 'Phone number is required.';
  if (!countryCode) errors.countryCode = 'Country code is required.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: { email, username, password, firstName, lastName, phone, countryCode, ...(middleName ? { middleName } : {}), ...(country ? { country } : {}), ...(portfolioURL ? { portfolioURL } : {}) },
    errors: {},
  };
}

export function validateEmployerSignup(input: unknown): ValidationResult<{
  email: string; username: string; password: string; companyName: string; country: string;
  companySize?: number; industry?: string; website?: string; taxID?: string; billingEmail?: string;
}> {
  const errors: Record<string, string> = {};
  const i = (input ?? {}) as Record<string, unknown>;
  const email = typeof i.email === 'string' ? i.email.trim().toLowerCase() : '';
  const username = typeof i.username === 'string' ? i.username.trim() : '';
  const password = typeof i.password === 'string' ? i.password : '';
  const companyName = typeof i.companyName === 'string' ? i.companyName.trim() : '';
  const country = typeof i.country === 'string' ? i.country.trim() : '';
  const companySize = typeof i.companySize === 'number' ? i.companySize : (typeof i.companySize === 'string' && i.companySize ? Number(i.companySize) : undefined);
  const industry = typeof i.industry === 'string' ? i.industry.trim() : '';
  const website = typeof i.website === 'string' ? i.website.trim() : '';
  const taxID = typeof i.taxID === 'string' ? i.taxID.trim() : '';
  const billingEmail = typeof i.billingEmail === 'string' ? i.billingEmail.trim().toLowerCase() : '';

  if (!emailRe.test(email)) errors.email = 'A valid work email is required.';
  if (username.length < 3) errors.username = 'Username must be at least 3 characters.';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (!companyName) errors.companyName = 'Company name is required.';
  if (!country) errors.country = 'Country is required.';
  if (billingEmail && !emailRe.test(billingEmail)) errors.billingEmail = 'Billing email must be valid.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: { email, username, password, companyName, country, ...(companySize ? { companySize } : {}), ...(industry ? { industry } : {}), ...(website ? { website } : {}), ...(taxID ? { taxID } : {}), ...(billingEmail ? { billingEmail } : {}) },
    errors: {},
  };
}
