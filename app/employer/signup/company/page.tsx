'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Alert, Button, Input } from '@/components/ds';
import { AuthShell } from '@/components/shared/auth-shell';
import { api } from '@/lib/api/client';
import { validateEmployerSignup } from '@/lib/contracts/validation';

const DRAFT_KEY = 'taaphire_employer_signup_draft';

type AccountDraft = { username: string; email: string; password: string };
type CompanyForm = { companyName: string; companySize: string; industry: string; country: string; website: string; taxID: string; billingEmail: string };

function subscribeDraft(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

function getDraftSnapshot(): string | null {
  try { return sessionStorage.getItem(DRAFT_KEY); } catch { return null; }
}

function getServerDraftSnapshot(): string | null { return null; }

function subscribeHydrated() { return () => {}; }
function getClientHydrated() { return true; }
function getServerHydrated() { return false; }

function parseDraft(raw: string | null): AccountDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AccountDraft>;
    if (!parsed.username || !parsed.email || !parsed.password) return null;
    return { username: String(parsed.username), email: String(parsed.email), password: String(parsed.password) };
  } catch {
    return null;
  }
}

const initialCompany: CompanyForm = { companyName: '', companySize: '', industry: '', country: '', website: '', taxID: '', billingEmail: '' };

export default function EmployerSignupCompanyPage() {
  const router = useRouter();
  const hydrated = useSyncExternalStore(subscribeHydrated, getClientHydrated, getServerHydrated);
  const rawDraft = useSyncExternalStore(subscribeDraft, getDraftSnapshot, getServerDraftSnapshot);
  // undefined = still hydrating; null = hydrated and draft missing (safe to redirect back)
  const draft = useMemo(() => (hydrated ? parseDraft(rawDraft) : undefined), [hydrated, rawDraft]);
  const [form, setForm] = useState<CompanyForm>(initialCompany);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (draft === null) router.replace('/employer/signup');
  }, [draft, router]);

  const set = (k: keyof CompanyForm, v: string) => {
    setForm((p) => ({ ...p, [k]: v }));
    setFieldErrors((p) => ({ ...p, [k]: '' }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const account = draft || parseDraft(getDraftSnapshot());
    if (!account) { router.replace('/employer/signup'); return; }

    const payload = {
      ...account,
      companyName: form.companyName,
      companySize: form.companySize ? Number(form.companySize) : undefined,
      industry: form.industry,
      country: form.country,
      website: form.website,
      taxID: form.taxID,
      billingEmail: form.billingEmail,
    };

    const parsed = validateEmployerSignup(payload);
    if (!parsed.ok) { setFieldErrors(parsed.errors); return; }

    setLoading(true);
    try {
      const result = await api.auth.employerSignup(parsed.data);
      if (!result.ok) throw new Error(result.error || 'Failed to create account');
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      setDone(true);
      setTimeout(() => router.push('/employer/login'), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create account';
      setError(message);
    } finally { setLoading(false); }
  };


  if (done) {
    return (
      <AuthShell backHref="/employer/login" backLabel="Back to login">
        <div className="rounded-3xl border border-line bg-page p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success"><svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7"/></svg></div>
          <h1 className="mt-5 text-2xl font-display font-bold text-ink">Account created</h1>
          <p className="mt-3 text-sm leading-7 text-ink-muted">Your employer account is ready. Redirecting you to sign in.</p>
          <div className="mt-6">
            <Link href="/employer/login"><Button className="w-full">Continue to employer login</Button></Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  if (!draft) return null;

  return (
    <AuthShell backHref="/employer/signup" backLabel="Back" maxWidth="max-w-3xl">
      <div className="rounded-3xl border border-line bg-page p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Employer account</p>
        <h1 className="mt-3 text-3xl font-display font-bold tracking-tight text-ink">Company details</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">Tell us about your company so we can set up hiring and compliance correctly.</p>

        {error ? <div className="mt-6"><Alert tone="danger" title="Could not create account">{error}</Alert></div> : null}

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input id="companyName" label="Company name" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} placeholder="Acme Inc." error={fieldErrors.companyName} required />
            </div>
            <div>
              <Input id="country" label="Country" value={form.country} onChange={(e) => set('country', e.target.value)} placeholder="e.g. United States" error={fieldErrors.country} required />
            </div>
            <div>
              <Input id="industry" label="Industry" value={form.industry} onChange={(e) => set('industry', e.target.value)} placeholder="e.g. Fintech" />
            </div>
            <div>
              <Input id="companySize" label="Company size (number of people)" type="number" min={1} value={form.companySize} onChange={(e) => set('companySize', e.target.value)} placeholder="e.g. 25" />
            </div>
            <div>
              <Input id="website" label="Company website" type="url" value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://company.com" />
            </div>
            <div>
              <Input id="taxID" label="Tax ID" optional value={form.taxID} onChange={(e) => set('taxID', e.target.value)} placeholder="Tax registration number" />
            </div>
            <div>
              <Input id="billingEmail" label="Billing email" type="email" value={form.billingEmail} onChange={(e) => set('billingEmail', e.target.value)} placeholder="billing@company.com" error={fieldErrors.billingEmail} />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-muted">Already have an account? <Link href="/employer/login" className="font-medium text-brand hover:text-brand-ink">Log in</Link></p>
            <Button type="submit" loading={loading}>Create employer account</Button>
          </div>
        </form>
      </div>
    </AuthShell>
  );
}
