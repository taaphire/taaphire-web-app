'use client';

import { Suspense } from 'react';
import { Logo } from '@/components/shared/Logo';
import { BlogAdminLoginForm } from './login-form';

export default function BlogAdminLogin() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl p-8 w-full max-w-md border border-gray-200 dark:border-gray-800">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Blog Admin</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-2">Enter password to access blog CMS</p>
        </div>

        <Suspense fallback={<div>Loading...</div>}>
          <BlogAdminLoginForm />
        </Suspense>

        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-[#0D9488] hover:underline">
            ← Back to Website
          </a>
        </div>
      </div>
    </div>
  );
}