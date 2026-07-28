'use client';

import { Suspense, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      if (data.requiresMFA) {
        setStep('mfa');
      } else {
        if (typeof window !== 'undefined' && data.session) {
          localStorage.setItem('taaphire_user_email', email);
          localStorage.setItem('taaphire_session', JSON.stringify(data.session));
        }
        router.push('/talent/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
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
        body: JSON.stringify({ email, mfaCode }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      if (typeof window !== 'undefined' && data.session) {
        localStorage.setItem('taaphire_user_email', email);
        localStorage.setItem('taaphire_session', JSON.stringify(data.session));
      }
      
      router.push('/talent/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid or expired code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800">
      {step === 'credentials' ? (
        <>
          <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2 text-center">
            Welcome Back
          </h2>
          <p className="text-[#6B7280] dark:text-gray-400 mb-6 text-center text-sm">
            Log in to access your TaapHire dashboard
          </p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                Email Address
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full"
              />
              {/* FORGOT PASSWORD LINK ADDED HERE */}
              <div className="flex justify-end mt-2">
                <Link href="/auth/forgot-password" className="text-sm text-[#0D9488] hover:underline font-medium">
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold"
            >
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
        // ... (MFA Step remains exactly the same as before)
        <>
          <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2 text-center">
            Check Your Email
          </h2>
          <p className="text-[#6B7280] dark:text-gray-400 mb-6 text-center text-sm">
            We've sent a 6-digit verification code to <br />
            <span className="font-semibold text-[#111827] dark:text-white">{email}</span>
          </p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleMFASubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1 text-center">
                Enter 6-Digit Code
              </label>
              <Input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                required
                placeholder="000000"
                className="w-full text-center text-3xl tracking-[0.5em] font-mono"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading || mfaCode.length !== 6}
              className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify & Log In'}
            </Button>
            
            <button
              type="button"
              onClick={() => {
                setStep('credentials');
                setMfaCode('');
                setError('');
              }}
              className="w-full text-sm text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488] transition-colors mt-2"
            >
              ← Back to password login
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <div className="p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo />
        <Link href="/" className="text-sm text-[#6B7280] hover:text-[#0D9488] font-medium transition-colors">
          ← Back to Website
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <Suspense fallback={
          <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        }>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}