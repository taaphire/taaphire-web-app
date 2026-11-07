'use client';

import { useState, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  Loader2,
  Eye,
  EyeOff,
  ArrowRight,
  LockKeyhole,
  AlertCircle,
  Mail,
  KeyRound,
  ArrowLeft,
  Building2,
} from 'lucide-react';
import posthog from 'posthog-js';

function EmployerLoginForm() {
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/employer/dashboard';

  const handleCredentialsSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/employer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.requiresMfa) {
          setStep('mfa');
          setMfaCode('');
        } else {
          if (data.userId) {
            posthog.identify(data.userId, { email: data.email });
          }
          router.push(redirect);
          router.refresh();
        }
      } else {
        setError(data.error || 'Invalid credentials. Please try again.');
      }
    } catch {
      setError('Unable to connect. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (mfaCode.length !== 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/employer/verify-mfa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: mfaCode }),
        credentials: 'include',
      });

      const data = await response.json();

      if (response.ok) {
        if (data.userId) {
          posthog.identify(data.userId, { email: data.email });
        }
        window.location.href = redirect;
      } else {
        setError(data.error || 'Invalid or expired code. Please try again.');
      }
    } catch {
      setError('Unable to connect. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md animate-enter">
      {/* Brand Logo */}
      <div className="mb-6 flex flex-col items-center text-center">
        <Link href="/" aria-label="TaapHire homepage" className="mb-4 inline-flex items-center transition-transform duration-300 hover:scale-[1.03]">
          <Image
            src="/TaapHire-Logo-Dark-BG.png"
            alt="TaapHire"
            width={240}
            height={100}
            priority
            className="h-auto w-48 object-contain sm:w-56"
          />
        </Link>
        
        <div className="mb-5 inline-flex items-center justify-center w-16 h-16 bg-[#0D9488] rounded-2xl shadow-lg shadow-[#0D9488]/20">
          <Building2 className="h-8 w-8 text-white" />
        </div>

        <div className="inline-flex items-center gap-3 rounded-full border border-teal-400/20 bg-teal-400/10 px-5 py-3 shadow-lg shadow-teal-950/20">
          <ShieldCheck className="h-6 w-6 shrink-0 text-teal-300" />
          <span className="text-base font-bold uppercase tracking-[0.12em] text-teal-200 sm:text-lg">
            Employer Portal
          </span>
        </div>
      </div>

      {/* Login card */}
      <div className="rounded-3xl border border-white/10 bg-[#111B2D]/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
        <div className="mb-7">
          <h2 className="text-lg font-semibold text-white">
            {step === 'credentials' ? 'Employer sign in' : 'Two-Factor Authentication'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {step === 'credentials' 
              ? 'Enter your credentials to access your dashboard.' 
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        <form onSubmit={step === 'credentials' ? handleCredentialsSubmit : handleMfaSubmit} className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <p className="text-sm leading-5 text-red-200">{error}</p>
            </div>
          )}

          {step === 'credentials' ? (
            <>
              <div>
                <label
                  htmlFor="employer-email"
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  Email Address
                </label>

                <div className="group relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <Mail className="h-4 w-4 text-slate-500 transition-colors group-focus-within:text-teal-400" />
                  </div>

                  <input
                    id="employer-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="email"
                    autoFocus
                    className="w-full rounded-xl border border-white/10 bg-[#0A1221] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition-all duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-teal-400/70 focus:ring-4 focus:ring-teal-400/10"
                    placeholder="you@company.com"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="employer-password"
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  Password
                </label>

                <div className="group relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <LockKeyhole className="h-4 w-4 text-slate-500 transition-colors group-focus-within:text-teal-400" />
                  </div>

                  <input
                    id="employer-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-white/10 bg-[#0A1221] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition-all duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-teal-400/70 focus:ring-4 focus:ring-teal-400/10"
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition-colors hover:text-teal-300 focus-visible:outline-none focus-visible:text-teal-300"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="mfa-code"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Verification Code
              </label>

              <div className="group relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                  <KeyRound className="h-4 w-4 text-slate-500 transition-colors group-focus-within:text-teal-400" />
                </div>

                <input
                  id="mfa-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => {
                    setMfaCode(e.target.value.replace(/\D/g, ''));
                    if (error) setError('');
                  }}
                  autoFocus
                  className="w-full rounded-xl border border-white/10 bg-[#0A1221] py-3.5 pl-11 pr-4 text-center text-lg font-mono tracking-[0.2em] text-white outline-none transition-all duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-teal-400/70 focus:ring-4 focus:ring-teal-400/10"
                  placeholder="000000"
                  required
                  disabled={isLoading}
                />
              </div>
              
              <button 
                type="button" 
                onClick={() => {
                  setStep('credentials');
                  setError('');
                  setMfaCode('');
                }}
                className="mt-3 flex items-center gap-1 text-xs text-teal-400 transition-colors hover:text-teal-300"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to password
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || (step === 'credentials' ? !password || !email : mfaCode.length !== 6)}
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#0D9488] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0F766E] hover:shadow-xl hover:shadow-teal-950/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {step === 'credentials' ? 'Verifying credentials...' : 'Verifying code...'}
              </>
            ) : (
              <>
                {step === 'credentials' ? 'Access dashboard' : 'Verify & Login'}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-400">
            Don't have an employer account?{' '}
            <Link href="/employer/signup" className="text-teal-400 hover:text-teal-300 font-semibold underline">
              Sign up
            </Link>
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-5">
          <ShieldCheck className="h-4 w-4 text-teal-400" />
          <p className="text-xs text-slate-500">
            Protected access for authorized employers
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-teal-400 font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </div>
    </div>
  );
}

export default function EmployerLoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] p-4 sm:p-6">
      <Suspense
        fallback={
          <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-teal-400" />
          </div>
        }
      >
        <EmployerLoginForm />
      </Suspense>
    </div>
  );
}