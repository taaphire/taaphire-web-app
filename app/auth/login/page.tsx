'use client';

import { Suspense } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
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

      // Store session
      if (typeof window !== 'undefined') {
        localStorage.setItem('taaphire_user_email', email);
        if (data.session) {
          localStorage.setItem('taaphire_session', JSON.stringify(data.session));
        }
      }

      // Redirect to talent dashboard
      router.push('/talent/dashboard');
      
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800">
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