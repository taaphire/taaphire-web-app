'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from '@/components/ui/country-code-select';
import { ProgressBar } from '@/components/ui/progress-bar';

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

      // In the handleSubmit function of TalentSignupFlow:
if (!response.ok) {
  throw new Error(data.error || 'Failed to create account');
}

// ✅ Save email to localStorage before redirecting
if (typeof window !== 'undefined') {
  localStorage.setItem('taaphire_user_email', formData.email);
}

// Redirect to login with success message
router.push(`/auth/login?message=${encodeURIComponent('Account created! Please check your email to verify your account.')}`);

      // Redirect to login with a success message, or to a dedicated "Check your email" page
      // Inside handleSubmit, replace the router.push with:
      router.push(`/auth/login?message=${encodeURIComponent('Account created! Please check your email to verify your account before logging in.')}`);
      
    } catch (err) {
      console.error('Signup error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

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
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-md font-medium mb-6">
            <span className="w-2 h-2 bg-[#0D9488] rounded-full animate-pulse"></span>
            <span>Early Access · Sign Up Today</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white mb-2">
            Join TaapHire Talent
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
            Create your profile and account in two quick steps.
          </p>
        </div>

        <div className="mb-8">
          <ProgressBar currentStep={currentStep} totalSteps={steps.length} steps={steps} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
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
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 dark:border-gray-800">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Profile Basics
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          Let's start with your professional details.
        </p>
      </div>
      
      <div className="space-y-6">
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
              className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white w-[110px]"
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
            placeholder="https://yourportfolio.com or github.com/username"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            Link to your GitHub, Behance, personal website, or a document showcasing your work.
          </p>
        </div>
      </div>

      <div className="mt-10 flex justify-end">
        <Button
          onClick={onNext}
          disabled={!isValid}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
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

  // Debounced email check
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

    const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameExists, setUsernameExists] = useState(false);

  // Debounced username check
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

    // Prevent proceeding if email OR username exists
  const isValid = data.email && data.username && data.password && data.password.length >= 6 && !emailExists && !usernameExists;

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 dark:border-gray-800">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Account Setup
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          Secure your profile with an email and password.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
      
      <div className="space-y-6">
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
          <Input
            type="password"
            value={data.password}
            onChange={(e) => onChange('password', e.target.value)}
            placeholder="Min. 6 characters"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            A verification link will be sent to your email after signup.
          </p>
        </div>
      </div>

      <div className="mt-10 flex justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          Back
        </Button>
        <Button
          onClick={onSubmit}
          disabled={isLoading || !isValid}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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