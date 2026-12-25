'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { setUserSession } from '@/lib/auth';
import posthog from 'posthog-js';

// 1. Extract the form logic into a separate component that uses useSearchParams
function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // ✅ 1. Read attribution data from localStorage
      const storedAttribution = typeof window !== 'undefined' 
        ? localStorage.getItem('taaphire_traffic_attribution') 
        : null;
      
      const attribution = storedAttribution ? JSON.parse(storedAttribution) : null;

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // ✅ 2. Include the attribution object in the request body
        body: JSON.stringify({ 
          email, 
          username, 
          password,
          attribution 
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      // Auto-login immediately
      setUserSession(data.session);
      if (data.userId) {
        posthog.identify(data.userId, {
          email: data.email,
          username: data.username,
        });
        posthog.capture('talent_registration_completed', { registration_method: 'email_password' });
      }
      
      // ✅ 3. Clear pending email AND attribution data after successful signup
      if (typeof window !== 'undefined') {
        localStorage.removeItem('taaphire_pending_email');
        localStorage.removeItem('taaphire_traffic_attribution');
      }
      
      router.push('/talent/dashboard');
      
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-800">
      <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2 text-center">Secure Your Account</h2>
      <p className="text-[#6B7280] dark:text-gray-400 mb-6 text-center text-sm">
        Create a username and password to access your TaapHire dashboard.
      </p>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Email</label>
          <Input type="email" value={email} disabled className="bg-gray-50 dark:bg-gray-800 cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Username</label>
          <Input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="johndoe" />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Password</label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" minLength={8} />
        </div>
        <Button type="submit" disabled={isLoading} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 font-semibold">
          {isLoading ? 'Creating Account...' : 'Create Account & Access Dashboard'}
        </Button>
      </form>
      
      <div className="mt-6 text-center">
        <Link href="/auth/login" className="text-sm text-[#0D9488] hover:underline">
          Already have an account? Log in
        </Link>
      </div>
    </div>
  );
}

// 2. Wrap the component in a Suspense boundary in the default export
export default function RegisterPage() {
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
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}