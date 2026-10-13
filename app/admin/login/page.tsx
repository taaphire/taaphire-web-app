'use client';

import { useState, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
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
} from 'lucide-react';

function LoginForm() {
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [email, setEmail] = useState('taaphire1@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRedirect = searchParams.get('redirect') || '/admin';
  const redirect = requestedRedirect.startsWith('/') &&
    !requestedRedirect.startsWith('//') &&
    !requestedRedirect.startsWith('/\\')
    ? requestedRedirect
    : '/admin';

  const handleCredentialsSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/login', {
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
      const response = await fetch('/api/admin/verify-mfa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: mfaCode }),
        credentials: 'include', // ✅ Important for cookies
      });

      const data = await response.json();

      if (response.ok) {
        // Force a hard reload to ensure cookies are recognized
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080F1E] px-4 py-10 sm:px-6">
      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(13,148,136,0.17),_transparent_55%)]" />

        <div className="animate-orb absolute -left-32 top-10 h-80 w-80 rounded-full bg-teal-500/10 blur-[100px]" />
        <div className="animate-orb-delayed absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[110px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md animate-enter">
        {/* Brand */}
        <div className="mb-2 flex flex-col items-center text-center">
          <a
            href="/"
            aria-label="TaapHire homepage"
            className="mb-5 inline-flex items-center transition-transform duration-300 hover:scale-[1.03]"
          >
            <Image
              src="/TaapHire-Logo-Dark-BG.png"
              alt="TaapHire"
              width={240}
              height={100}
              priority
              className="h-auto w-48 object-contain sm:w-56"
            />
          </a>

          <div className="inline-flex items-center gap-3 rounded-full border border-teal-400/20 bg-teal-400/10 px-5 py-3 shadow-lg shadow-teal-950/20">
            <ShieldCheck className="h-6 w-6 shrink-0 text-teal-300" />
            <span className="text-base font-bold uppercase tracking-[0.12em] text-teal-200 sm:text-lg">
              Secure Admin Portal
            </span>
          </div>
        </div>

        {/* Login card */}
        <div className="rounded-3xl border border-white/10 bg-[#111B2D]/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
          <div className="mb-7">
            <h2 className="text-lg font-semibold text-white">
              {step === 'credentials' ? 'Admin sign in' : 'Two-Factor Authentication'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {step === 'credentials' 
                ? 'Enter your credentials to continue.' 
                : `Enter the 6-digit code sent to ${email}`}
            </p>
          </div>

          <form onSubmit={step === 'credentials' ? handleCredentialsSubmit : handleMfaSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 animate-enter"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                <p className="text-sm leading-5 text-red-200">{error}</p>
              </div>
            )}

            {step === 'credentials' ? (
              <>
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    Admin email
                  </label>

                  <div className="group relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Mail className="h-4 w-4 text-slate-500 transition-colors group-focus-within:text-teal-400" />
                    </div>

                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      autoComplete="email"
                      autoFocus
                      className="w-full rounded-xl border border-white/10 bg-[#0A1221] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition-all duration-200 placeholder:text-slate-600 hover:border-white/20 focus:border-teal-400/70 focus:ring-4 focus:ring-teal-400/10"
                      placeholder="admin@taaphire.com"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    Admin password
                  </label>

                  <div className="group relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <LockKeyhole className="h-4 w-4 text-slate-500 transition-colors group-focus-within:text-teal-400" />
                    </div>

                    <input
                      id="admin-password"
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

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-5">
            <ShieldCheck className="h-4 w-4 text-teal-400" />
            <p className="text-xs text-slate-500">
              Protected access for authorized administrators
            </p>
          </div>
        </div>

        <p className="mt-7 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} TaapHire. All rights reserved.
        </p>
      </div>

      <style jsx>{`
        .animate-enter {
          animation: enter 650ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .animate-orb {
          animation: float 12s ease-in-out infinite alternate;
        }

        .animate-orb-delayed {
          animation: float 15s ease-in-out infinite alternate-reverse;
        }

        @keyframes enter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          from {
            transform: translate3d(0, 0, 0) scale(1);
          }
          to {
            transform: translate3d(30px, -25px, 0) scale(1.12);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-enter,
          .animate-orb,
          .animate-orb-delayed {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080F1E]">
          <Loader2 className="h-8 w-8 animate-spin text-teal-400" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}