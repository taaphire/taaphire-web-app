'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Mail } from 'lucide-react';
import { Alert, Button, FieldLabel, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';
import { CountryCodeSelect } from '@/components/ui/country-code-select';
import { api } from '@/lib/api/client';

interface SignupData {
  fullName: string;
  countryCode: string;
  phone: string;
  portfolioUrl: string;
  email: string;
  username: string;
  password: string;
}


function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = parts.shift() || '';
  const lastName = parts.length ? parts.join(' ') : '';
  return { firstName, lastName };
}

export function TalentSignupFlow() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [formData, setFormData] = useState<SignupData>({
    fullName: '',
    countryCode: '+234',
    phone: '',
    portfolioUrl: '',
    email: searchParams.get('email') || '',
    username: '',
    password: '',
  });

  const updateField = (field: keyof SignupData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const nextStep = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = 'Full name is required.';
    else {
      const { firstName, lastName } = splitName(formData.fullName);
      if (!firstName || !lastName) errors.fullName = 'Enter your first and last name.';
    }
    if (!formData.phone.trim()) errors.phone = 'Phone number is required.';
    if (!formData.countryCode.trim()) errors.countryCode = 'Country code is required.';
    if (!formData.portfolioUrl.trim()) errors.portfolioUrl = 'Portfolio or profile link is required.';
    else {
      try { new URL(formData.portfolioUrl); } catch { errors.portfolioUrl = 'Enter a valid URL (including https://).'; }
    }
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }
    setFieldErrors({});
    setCurrentStep(2);
  };

  const handleSubmit = async () => {
    setError(null);
    const errors: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) errors.email = 'A valid email is required.';
    if (formData.username.trim().length < 3) errors.username = 'Username must be at least 3 characters.';
    if (formData.password.length < 8) errors.password = 'Password must be at least 8 characters.';
    const { firstName, lastName } = splitName(formData.fullName);
    if (!firstName || !lastName) errors.fullName = 'Enter your first and last name.';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required.';
    if (!formData.portfolioUrl.trim()) errors.portfolioUrl = 'Portfolio or profile link is required.';
    if (Object.keys(errors).length) { setFieldErrors(errors); return; }

    setIsLoading(true);
    try {
      const result = await api.auth.candidateSignup({
        email: formData.email.trim().toLowerCase(),
        username: formData.username.trim(),
        password: formData.password,
        firstName,
        lastName,
        phone: formData.phone.trim(),
        countryCode: formData.countryCode.trim(),
        portfolioURL: formData.portfolioUrl.trim(),
      });
      if (!result.ok) throw new Error(result.error || 'Failed to create account');
      setUserEmail(formData.email.trim().toLowerCase());
      setIsSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthShell backHref="/" backLabel="Back to website">
        <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Mail className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-6 text-3xl font-display font-bold tracking-tight text-ink">Check your email</h1>
          <p className="mt-3 text-sm leading-7 text-ink-muted">We sent a verification link to</p>
          <p className="mt-1 text-base font-semibold text-ink break-all">{userEmail}</p>
          <div className="mt-6 rounded-2xl border border-warning/30 bg-warning/5 p-4 text-left">
            <p className="text-sm text-ink">Verify your email before signing in. If it doesn’t arrive, check your spam folder.</p>
          </div>
          <div className="mt-8 flex flex-col gap-3">
            <Link href="/auth/login"><Button className="w-full">Go to login</Button></Link>
            <Link href="/" className="text-sm font-medium text-ink-muted hover:text-brand">Back to website</Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell backHref="/signup" backLabel="Back" maxWidth="max-w-2xl">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Talent profile</p>
        <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">Create your account</h1>
        <p className="mt-3 text-sm leading-7 text-ink-muted">Set up your profile so international employers can evaluate you for real opportunities.</p>

        {error ? <div className="mt-6"><Alert tone="danger" title="Could not create account">{error}</Alert></div> : null}

        <div className="mt-8">
          {currentStep === 1 ? (
            <StepOne data={formData} errors={fieldErrors} onChange={updateField} onNext={nextStep} />
          ) : (
            <StepTwo data={formData} errors={fieldErrors} onChange={updateField} onBack={() => setCurrentStep(1)} onSubmit={handleSubmit} isLoading={isLoading} />
          )}
        </div>

        <p className="mt-8 text-sm text-ink-muted">Already have an account? <Link href="/auth/login" className="font-medium text-brand hover:text-brand-ink">Log in</Link></p>
      </div>
    </AuthShell>
  );
}

function StepOne({ data, errors, onChange, onNext }: { data: SignupData; errors: Record<string, string>; onChange: (f: keyof SignupData, v: string) => void; onNext: () => void; }) {
  return (
    <div className="space-y-5">
      <Input id="fullName" label="Full name" value={data.fullName} onChange={(e) => onChange('fullName', e.target.value)} placeholder="First and last name" error={errors.fullName} required />
      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-ink">Phone number <span className="ml-1 text-danger-ink" aria-hidden="true">*</span></label>
        <div className="flex gap-3">
          <div className="w-[120px] shrink-0">
            <CountryCodeSelect value={data.countryCode} onChange={(code) => onChange('countryCode', code)} className="w-full bg-surface border-line text-ink" />
          </div>
          <div className="flex-1">
            <input id="phone" type="tel" value={data.phone} onChange={(e) => onChange('phone', e.target.value.replace(/[^\d+]/g, ''))} placeholder="8012345678" aria-invalid={!!errors.phone} className={`min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle ${errors.phone ? 'border-danger' : 'border-line-strong hover:border-ink-subtle'}`} required />
          </div>
        </div>
        {errors.phone ? <p className="mt-1.5 text-xs text-danger-ink">{errors.phone}</p> : null}
      </div>
      <Input id="portfolioUrl" label="Portfolio or professional link" type="url" value={data.portfolioUrl} onChange={(e) => onChange('portfolioUrl', e.target.value)} placeholder="https://linkedin.com/in/you" error={errors.portfolioUrl} hint="LinkedIn, GitHub, Behance, or a personal website." required />
      <div className="flex justify-end pt-2">
        <Button onClick={onNext}>Continue</Button>
      </div>
    </div>
  );
}

function StepTwo({ data, errors, onChange, onBack, onSubmit, isLoading }: { data: SignupData; errors: Record<string, string>; onChange: (f: keyof SignupData, v: string) => void; onBack: () => void; onSubmit: () => void; isLoading: boolean; }) {
  const [showPassword, setShowPassword] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameExists, setUsernameExists] = useState(false);

  useEffect(() => {
    if (!data.email || data.email.length < 5) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsCheckingEmail(true);
      try {
        const res = await fetch(`/api/auth/check-email?email=${encodeURIComponent(data.email)}`);
        const result = await res.json();
        if (!cancelled) setEmailExists(!!result.exists);
      } catch { /* ignore */ } finally { if (!cancelled) setIsCheckingEmail(false); }
    }, 700);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [data.email]);

  useEffect(() => {
    if (!data.username || data.username.length < 3) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsCheckingUsername(true);
      try {
        const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(data.username)}`);
        const result = await res.json();
        if (!cancelled) setUsernameExists(!!result.exists);
      } catch { /* ignore */ } finally { if (!cancelled) setIsCheckingUsername(false); }
    }, 700);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [data.username]);

  const emailTaken = data.email.length >= 5 && emailExists;
  const usernameTaken = data.username.length >= 3 && usernameExists;
  const canSubmit = data.email && data.username && data.password.length >= 8 && !emailTaken && !usernameTaken && !isCheckingEmail && !isCheckingUsername;

  return (
    <div className="space-y-5">
      <div>
        <FieldLabel htmlFor="email" required>Email address</FieldLabel>
        <div className="relative">
          <input id="email" type="email" value={data.email} onChange={(e) => onChange('email', e.target.value)} placeholder="you@example.com" aria-invalid={!!errors.email || emailExists} className={`min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle ${errors.email || emailExists ? 'border-danger' : 'border-line-strong hover:border-ink-subtle'}`} required />
          {isCheckingEmail ? <div className="absolute right-3 top-1/2 -translate-y-1/2"><div className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" /></div> : null}
        </div>
        {emailExists ? <p className="mt-1.5 text-xs text-danger-ink">An account with this email already exists. <Link href="/auth/login" className="underline">Log in instead</Link>.</p> : null}
        {errors.email ? <p className="mt-1.5 text-xs text-danger-ink">{errors.email}</p> : null}
      </div>
      <div>
        <FieldLabel htmlFor="username" required>Username</FieldLabel>
        <div className="relative">
          <input id="username" value={data.username} onChange={(e) => onChange('username', e.target.value.replace(/\s+/g, '').toLowerCase())} placeholder="yourname" aria-invalid={!!errors.username || usernameExists} className={`min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle ${errors.username || usernameExists ? 'border-danger' : 'border-line-strong hover:border-ink-subtle'}`} required />
          {isCheckingUsername ? <div className="absolute right-3 top-1/2 -translate-y-1/2"><div className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" /></div> : null}
        </div>
        {usernameExists ? <p className="mt-1.5 text-xs text-danger-ink">This username is already taken.</p> : null}
        {errors.username ? <p className="mt-1.5 text-xs text-danger-ink">{errors.username}</p> : null}
      </div>
      <div>
        <FieldLabel htmlFor="password" required>Password</FieldLabel>
        <div className="relative">
          <input id="password" type={showPassword ? 'text' : 'password'} value={data.password} onChange={(e) => onChange('password', e.target.value)} placeholder="At least 8 characters" aria-invalid={!!errors.password} className={`min-h-[44px] w-full rounded-control border bg-surface px-3.5 py-2.5 pr-12 text-sm text-ink placeholder:text-ink-subtle ${errors.password ? 'border-danger' : 'border-line-strong hover:border-ink-subtle'}`} required />
          <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-ink-subtle">Use at least 8 characters.</p>
        {errors.password ? <p className="mt-1.5 text-xs text-danger-ink">{errors.password}</p> : null}
      </div>
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
        <Button variant="secondary" onClick={onBack} type="button">Back</Button>
        <Button onClick={onSubmit} loading={isLoading} disabled={!canSubmit || isLoading}>Create account</Button>
      </div>
    </div>
  );
}
