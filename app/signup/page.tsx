'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function SignupSelectionPage() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<'talent' | 'employer' | null>(null);

  const handleContinue = () => {
    if (selectedType === 'talent') {
      router.push('/talent/signup');
    } else if (selectedType === 'employer') {
      router.push('/employer/signup');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      {/* Header with Back to Website */}
      <header className="p-4 sm:p-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0D9488] dark:text-gray-400 dark:hover:text-[#0D9488] font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:px-6 lg:px-8 pb-12">
        <div className="w-full max-w-2xl animate-enter">
          {/* Brand Logo */}
          <div className="mb-6 sm:mb-8 flex flex-col items-center text-center">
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
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#111827] dark:text-white mb-3">
              Create Your Account
            </h1>
            <p className="text-base sm:text-lg text-[#6B7280] dark:text-gray-400 max-w-md mx-auto">
              Choose your account type to get started
            </p>
          </div>

          {/* Toggle Selection Cards */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-800 shadow-xl mb-6">
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
              {/* Talent Card */}
              <button
                onClick={() => setSelectedType('talent')}
                className={`relative p-5 sm:p-6 rounded-xl border-2 text-left transition-all duration-300 ${
                  selectedType === 'talent'
                    ? 'border-[#0D9488] bg-[#0D9488]/5'
                    : 'border-gray-200 dark:border-gray-700 hover:border-[#0D9488]/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selectedType === 'talent' ? 'bg-[#0D9488] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600'
                  }`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#111827] dark:text-white mb-1">I am Talent</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">
                      Find verified global jobs, build your profile, and get paid securely.
                    </p>
                  </div>
                </div>
                {selectedType === 'talent' && (
                  <div className="absolute top-4 right-4 w-6 h-6 bg-[#0D9488] rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>

              {/* Employer Card */}
              <button
                onClick={() => setSelectedType('employer')}
                className={`relative p-5 sm:p-6 rounded-xl border-2 text-left transition-all duration-300 ${
                  selectedType === 'employer'
                    ? 'border-[#0D9488] bg-[#0D9488]/5'
                    : 'border-gray-200 dark:border-gray-700 hover:border-[#0D9488]/50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selectedType === 'employer' ? 'bg-[#0D9488] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600'
                  }`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[#111827] dark:text-white mb-1">I am Hiring</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">
                      Post jobs, find verified African talent, and manage compliant contracts.
                    </p>
                  </div>
                </div>
                {selectedType === 'employer' && (
                  <div className="absolute top-4 right-4 w-6 h-6 bg-[#0D9488] rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
            </div>

            <Button
              onClick={handleContinue}
              disabled={!selectedType}
              className="w-full bg-[#0D9488] hover:bg-[#0F766E] disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white py-5 sm:py-6 text-base sm:text-lg font-semibold transition-all"
            >
              {selectedType ? `Continue as ${selectedType === 'talent' ? 'Talent' : 'Employer'} →` : 'Select an option to continue'}
            </Button>

            <div className="mt-6 text-center">
              <p className="text-sm text-[#6B7280] dark:text-gray-400">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-[#0D9488] hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}