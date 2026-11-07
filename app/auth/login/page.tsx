'use client';

import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import posthog from 'posthog-js';

function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');

  const [identifier, setIdentifier] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      if (data.requiresMFA) {
        setUserEmail(data.email);
        setStep('mfa');
      } else {
        if (typeof window !== 'undefined' && data.session) {
          localStorage.setItem('taaphire_user_email', data.email || identifier);
          localStorage.setItem('taaphire_session', JSON.stringify(data.session));
          posthog.identify(data.session.userId, {
            email: data.session.email,
            username: data.session.username,
          });
          posthog.capture('talent_login_completed', { login_method: 'password' });
        }
        router.push('/talent/dashboard');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMFASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/mfa-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, mfaCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      if (typeof window !== 'undefined' && data.session) {
        localStorage.setItem('taaphire_user_email', userEmail);
        localStorage.setItem('taaphire_session', JSON.stringify(data.session));
        posthog.identify(data.session.userId, {
          email: data.session.email,
          username: data.session.username,
        });
        posthog.capture('talent_login_completed', { login_method: 'mfa' });
      }

      router.push('/talent/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid or expired code. Please try again.');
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
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2">
          Welcome Back
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400 text-sm">
          Log in to access your TaapHire dashboard
        </p>
      </div>

      <div className="bg-white dark:bg-[#111827] p-6 sm:p-8 rounded-2xl shadow-xl w-full border border-gray-200 dark:border-gray-800">
        {step === 'credentials' ? (
          <>
            {error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label htmlFor="identifier" className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                  Email or Username
                </label>
                <Input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  placeholder="you@example.com or username"
                  className="w-full"
                  autoComplete="username"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center justify-center w-11 text-gray-500 hover:text-[#0D9488] dark:text-gray-400 dark:hover:text-[#0D9488] transition-colors focus-visible:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <div className="flex justify-end mt-2">
                  <Link href="/auth/forgot-password" className="text-sm text-[#0D9488] hover:underline font-medium">
                    Forgot password?
                  </Link>
                </div>
              </div>

              <Button type="submit" disabled={isLoading} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold">
                {isLoading ? 'Logging in...' : 'Log In'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-[#6B7280] dark:text-gray-400">
                Don't have an account?{' '}
                <Link href="/signup" className="text-[#0D9488] hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </>
        ) : (
          <>
            {error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleMFASubmit} className="space-y-4">
              <div>
                <label htmlFor="mfaCode" className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1 text-center">
                  Enter 6-Digit Code
                </label>
                <Input
                  id="mfaCode"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  required
                  placeholder="000000"
                  autoComplete="one-time-code"
                  className="w-full text-center text-3xl tracking-[0.5em] font-mono"
                />
              </div>

              <Button type="submit" disabled={isLoading || mfaCode.length !== 6} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold disabled:opacity-50">
                {isLoading ? 'Verifying...' : 'Verify & Log In'}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setMfaCode('');
                  setError('');
                }}
                className="w-full text-sm text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488] transition-colors mt-2 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Back to password login
              </button>
            </form>
          </>
        )}
      </div>

      <div className="mt-6 flex justify-center">
        <Link href="/" className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0D9488] dark:text-gray-400 dark:hover:text-[#0D9488] font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] p-4 sm:p-6">
      <Suspense
        fallback={
          <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}