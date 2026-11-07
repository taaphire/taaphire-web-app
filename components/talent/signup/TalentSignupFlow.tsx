'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from '@/components/ui/country-code-select';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import posthog from 'posthog-js';

interface SignupData {
  fullName: string;
  countryCode: string;
  phone: string;
  portfolioUrl: string;
  email: string;
  username: string;
  password: string;
}

const steps = [
  { id: 1, title: 'Profile Basics', description: 'Your professional info' },
  { id: 2, title: 'Account Setup', description: 'Email, username & password' },
];

export function TalentSignupFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  
  const [formData, setFormData] = useState<SignupData>({
    fullName: '',
    countryCode: '+234',
    phone: '',
    portfolioUrl: '',
    email: searchParams.get('email') || '',
    username: '',
    password: '',
  });

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/talent/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create account');
      }

      posthog.capture('talent_signup_completed', {
        verification_required: true,
      });
      setUserEmail(formData.email);
      setIsSuccess(true);
      
    } catch (err) {
      console.error('Signup error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <header className="p-4 sm:p-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0D9488] dark:text-gray-400 dark:hover:text-[#0D9488] font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center p-4 sm:px-6 lg:px-8 pb-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl p-6 md:p-12 border border-gray-100 dark:border-gray-800 max-w-lg w-full text-center"
          >
            <div className="mb-6 flex justify-center">
              <div className="w-20 h-20 bg-[#0D9488]/10 dark:bg-[#0D9488]/20 rounded-full flex items-center justify-center">
                <Mail className="w-10 h-10 text-[#0D9488]" />
              </div>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-display font-bold text-[#111827] dark:text-white mb-4">
              Check Your Email
            </h2>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 md:p-6 mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                We've sent a verification link to
              </p>
              <p className="text-base md:text-lg font-semibold text-[#0D9488] break-all">
                {userEmail}
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Please check your inbox (and spam folder) and click the verification link to activate your account.
              </p>
              <p className="text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                ⚠️ You will not be able to log in until your email is verified.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <StepOneProfile data={formData} onChange={updateField} onNext={nextStep} />;
      case 2:
        return (
          <StepTwoAccount 
            data={formData} 
            onChange={updateField} 
            onSubmit={handleSubmit} 
            onBack={prevStep}
            isLoading={isLoading}
            error={error}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="p-4 sm:p-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#0D9488] dark:text-gray-400 dark:hover:text-[#0D9488] font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Website
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:px-6 lg:px-8 pb-12">
        <div className="w-full max-w-xl animate-enter">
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
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-[#111827] dark:text-white mb-2">
              Join TaapHire Talent
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-xl mx-auto px-4">
              Create your profile and account in two quick steps.
            </p>
          </div>

          <div className="mb-6 sm:mb-8 px-2">
            <ProgressBar currentStep={currentStep} totalSteps={steps.length} steps={steps} />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- STEP 1: PROFILE BASICS ---
function StepOneProfile({ 
  data, 
  onChange, 
  onNext 
}: { 
  data: SignupData; 
  onChange: (field: string, value: any) => void; 
  onNext: () => void;
}) {
  const isValid = data.fullName.trim().length > 0 && data.phone.trim().length > 0 && data.portfolioUrl.trim().length > 0;

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 w-full">
      <div className="text-center mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Profile Basics
        </h2>
        <p className="text-sm md:text-base text-[#6B7280] dark:text-gray-400">
          Let's start with your professional details.
        </p>
      </div>
      
      <div className="space-y-5 md:space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <Input
            type="text"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="Amara Okafor"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3">
            <CountryCodeSelect
              value={data.countryCode}
              onChange={(code) => onChange('countryCode', code)}
              className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white w-[100px] sm:w-[110px] shrink-0"
            />
            <Input
              type="tel"
              value={data.phone}
              onChange={(e) => onChange('phone', e.target.value.replace(/\D/g, ''))}
              placeholder="8012345678"
              className="flex-1 bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Portfolio / Projects Link <span className="text-red-500">*</span>
          </label>
          <Input
            type="url"
            value={data.portfolioUrl}
            onChange={(e) => onChange('portfolioUrl', e.target.value)}
            placeholder="https://yourportfolio.com"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            Link to your GitHub, Behance, personal website, or a document.
          </p>
        </div>
      </div>

      <div className="mt-8 md:mt-10 flex justify-end">
        <Button
          onClick={onNext}
          disabled={!isValid}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-5 md:py-6 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
        >
          Continue to Account Setup
        </Button>
      </div>
    </div>
  );
}

// --- STEP 2: ACCOUNT CREDENTIALS ---
function StepTwoAccount({ 
  data, 
  onChange, 
  onSubmit, 
  onBack,
  isLoading,
  error
}: { 
  data: SignupData; 
  onChange: (field: string, value: any) => void; 
  onSubmit: () => void;
  onBack: () => void;
  isLoading: boolean;
  error: string | null;
}) {
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameExists, setUsernameExists] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!data.email || data.email.length < 5) {
      setEmailExists(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsCheckingEmail(true);
      try {
        const response = await fetch(`/api/auth/check-email?email=${encodeURIComponent(data.email)}`);
        const result = await response.json();
        setEmailExists(result.exists);
      } catch (error) {
        console.error('Error checking email:', error);
      } finally {
        setIsCheckingEmail(false);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [data.email]);

  useEffect(() => {
    if (!data.username || data.username.length < 3) {
      setUsernameExists(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsCheckingUsername(true);
      try {
        const response = await fetch(`/api/auth/check-username?username=${encodeURIComponent(data.username)}`);
        const result = await response.json();
        setUsernameExists(result.exists);
      } catch (error) {
        console.error('Error checking username:', error);
      } finally {
        setIsCheckingUsername(false);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [data.username]);

  const isValid = data.email && data.username && data.password && data.password.length >= 6 && !emailExists && !usernameExists;

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 w-full">
      <div className="text-center mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Account Setup
        </h2>
        <p className="text-sm md:text-base text-[#6B7280] dark:text-gray-400">
          Secure your profile with an email and password.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
      
      <div className="space-y-5 md:space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Input
              type="email"
              value={data.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder="you@example.com"
              className={`w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white ${
                emailExists ? 'border-red-500 focus:ring-red-500' : ''
              }`}
            />
            {isCheckingEmail && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin h-4 w-4 border-2 border-[#0D9488] border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
          {emailExists && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              An account with this email already exists. <a href="/auth/login" className="underline font-semibold">Log in instead</a>.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Username <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Input
              type="text"
              value={data.username}
              onChange={(e) => onChange('username', e.target.value.replace(/\s+/g, '').toLowerCase())}
              placeholder="amara_dev"
              className={`w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white ${
                usernameExists ? 'border-red-500 focus:ring-red-500' : ''
              }`}
            />
            {isCheckingUsername && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin h-4 w-4 border-2 border-[#0D9488] border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
          {usernameExists && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400 font-medium">
              This username is already taken. Please choose another.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              value={data.password}
              onChange={(e) => onChange('password', e.target.value)}
              placeholder="Min. 6 characters"
              className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center justify-center w-10 text-gray-500 hover:text-[#0D9488] dark:text-gray-400 dark:hover:text-[#0D9488] transition-colors focus-visible:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            A verification link will be sent to your email after signup.
          </p>
        </div>
      </div>

      {/* Mobile Responsive Buttons: Stacked on mobile (Primary on top), Side-by-side on desktop */}
      <div className="mt-8 md:mt-10 flex flex-col-reverse sm:flex-row justify-between gap-3">
        <Button
          variant="outline"
          onClick={onBack}
          className="w-full sm:w-auto border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Go Back
        </Button>
        <Button
          onClick={onSubmit}
          disabled={isLoading || !isValid}
          className="w-full sm:w-auto bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-5 md:py-6 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Creating Account...
            </>
          ) : (
            'Create Account & Send Verification'
          )}
        </Button>
      </div>
    </div>
  );
}