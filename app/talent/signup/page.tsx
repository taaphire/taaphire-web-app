import { Suspense } from 'react';
import { TalentSignupFlow } from '@/components/talent/signup/TalentSignupFlow';

export default function TalentSignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    }>
      <TalentSignupFlow />
    </Suspense>
  );
}