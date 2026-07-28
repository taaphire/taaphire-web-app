'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <div className="p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo />
        <Link href="/" className="text-sm text-[#6B7280] hover:text-[#0D9488] font-medium transition-colors">
          ← Back to Website
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2 text-center">
            Reset Password
          </h2>
          <p className="text-[#6B7280] dark:text-gray-400 mb-6 text-center text-sm">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {success ? (
            <div className="text-center space-y-4">
              <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-900/50 rounded-lg">
                <p className="text-sm text-green-700 dark:text-green-400 font-medium">
                  Check your email!
                </p>
                <p className="text-sm text-green-600 dark:text-green-500 mt-1">
                  If an account exists for {email}, you will receive a password reset link shortly.
                </p>
              </div>
              <Link href="/auth/login">
                <Button className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold">
                  Back to Login
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold"
              >
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>

              <div className="text-center">
                <Link href="/auth/login" className="text-sm text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488] transition-colors">
                  ← Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}