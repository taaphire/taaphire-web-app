'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SkillsMultiSelect } from '@/components/ui/skills-multi-select';
import { CountryCodeSelect } from '@/components/ui/country-code-select';
import posthog from 'posthog-js';

interface WaitlistFormProps {
  audience: 'talent' | 'hiring';
}

const experienceOptions = [
  { value: '0-1', label: '0-1 years' },
  { value: '1-2', label: '1-2 years' },
  { value: '2-3', label: '2-3 years' },
  { value: '3-5', label: '3-5 years' },
  { value: '5-7', label: '5-7 years' },
  { value: '7-10', label: '7-10 years' },
  { value: '10+', label: '10+ years' },
];

const seniorityOptions = [
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid-Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead / Principal' },
];

// Email validation regex
const isValidEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export function WaitlistForm({ audience }: WaitlistFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    countryCode: '+234',
    skills: [] as string[],
    yearsOfExperience: '',
    seniorityLevel: '',
    linkedinUrl: '',
    dribbbleUrl: '',
    company: '',
    role: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [touched, setTouched] = useState({
    email: false,
    skills: false,
    yearsOfExperience: false,
    seniorityLevel: false,
  });

  // Reset form and return to landing page
  const resetToLanding = useCallback(() => {
    setIsSubmitted(false);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      countryCode: '+234',
      skills: [] as string[],
      yearsOfExperience: '',
      seniorityLevel: '',
      linkedinUrl: '',
      dribbbleUrl: '',
      company: '',
      role: '',
    });
    setError(null);
    setEmailError(null);
    setTouched({
      email: false,
      skills: false,
      yearsOfExperience: false,
      seniorityLevel: false,
    });
  }, []);

  // Validate email on change
  const handleEmailChange = (value: string) => {
    setFormData({ ...formData, email: value });
    if (touched.email) {
      if (!value) {
        setEmailError('Email is required');
      } else if (!isValidEmail(value)) {
        setEmailError('Please enter a valid email address');
      } else {
        setEmailError(null);
      }
    }
  };

  const handleEmailBlur = () => {
    setTouched({ ...touched, email: true });
    if (!formData.email) {
      setEmailError('Email is required');
    } else if (!isValidEmail(formData.email)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError(null);
    }
  };

  // Handle phone number input (digits only)
  const handlePhoneChange = (value: string) => {
    // Strip out any non-digit characters
    const digitsOnly = value.replace(/\D/g, '');
    setFormData({ ...formData, phone: digitsOnly });
  };

  // Check if form is valid
  const isFormValid = () => {
    const baseValid = 
      formData.fullName.trim() !== '' &&
      formData.email.trim() !== '' &&
      isValidEmail(formData.email) &&
      formData.phone.trim() !== '' &&
      formData.skills.length > 0;

    if (audience === 'talent') {
      return baseValid && formData.yearsOfExperience !== '' && formData.seniorityLevel !== '';
    } else {
      return baseValid && formData.company.trim() !== '' && formData.role.trim() !== '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      email: true,
      skills: true,
      yearsOfExperience: true,
      seniorityLevel: true,
    });

    // Validate email
    if (!formData.email) {
      setEmailError('Email is required');
      return;
    }
    if (!isValidEmail(formData.email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    // Validate skills
    if (formData.skills.length === 0) {
      setError('Please select at least one skill');
      return;
    }

    // Validate years of experience for talent
    if (audience === 'talent' && !formData.yearsOfExperience) {
      setError('Please select your years of experience');
      return;
    }

    // Validate seniority level for talent
    if (audience === 'talent' && !formData.seniorityLevel) {
      setError('Please select your seniority level');
      return;
    }

    // Validate company and role for hiring
    if (audience === 'hiring' && (!formData.company || !formData.role)) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          countryCode: formData.countryCode,
          audience: audience.toUpperCase(),
          skills: formData.skills,
          yearsOfExperience: formData.yearsOfExperience || undefined,
          seniorityLevel: formData.seniorityLevel || undefined,
          linkedinUrl: formData.linkedinUrl || undefined,
          dribbbleUrl: formData.dribbbleUrl || undefined,
          company: formData.company || undefined,
          role: formData.role || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      posthog.capture('waitlist_joined', {
        audience,
        skill_count: formData.skills.length,
      });
      setIsSubmitted(true);
    } catch (error) {
      console.error('Error submitting form:', error);
      setError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <section id="waitlist" className="py-6 px-6 bg-[#0D9488]">
        <div className="max-w-2xl mx-auto text-center">
          {/* Close button */}
          <button
            onClick={resetToLanding}
            aria-label="Close and return to home"
            className="absolute top-4 right-4 z-10
                       w-10 h-10 rounded-full
                       bg-white/10 hover:bg-white/25
                       border border-white/20
                       flex items-center justify-center
                       transition-colors cursor-pointer
                       backdrop-blur-sm"
          >
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.6 }}
            className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-display font-bold text-white mb-4">
              {audience === 'talent' ? "You're in. Let's get you hired." : "You're in. Let's find your next hire."}
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-md mx-auto">
              {audience === 'talent' 
                ? "Get ready to discover opportunities that match your skills."
                : "Get ready to discover verified African talent."}
            </p>

            {/* WhatsApp Community CTA - Only for Talent */}
            {audience === 'talent' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="bg-[#25D366] hover:bg-[#20BD5A] rounded-2xl p-8 max-w-md mx-auto backdrop-blur-sm border-2 border-white/30 shadow-2xl shadow-black/20"
              >
                <div className="flex flex-col items-center gap-4">
                  {/* WhatsApp Icon */}
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                    <svg 
                      className="w-10 h-10 text-[#25D366]" 
                      viewBox="0 0 24 24" 
                      fill="currentColor"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                  </div>
                  
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Join Our WhatsApp Community
                    </h3>
                    <p className="text-white/90 text-sm mb-4">
                      Don't miss updates! Get exclusive announcements, early access invites, and insider news directly on WhatsApp.
                    </p>
                  </div>

                  <a
                    href="https://chat.whatsapp.com/DpDcCWM1Mol19RJt00lX4Y"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-white hover:bg-gray-50 text-[#25D366] font-bold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <svg 
                      className="w-6 h-6" 
                      viewBox="0 0 24 24" 
                      fill="currentColor"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    <span>Join WhatsApp Community</span>
                    <svg 
                      className="w-5 h-5 ml-1" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>

                  <p className="text-xs text-white/70 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    No spam. Unsubscribe anytime.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Hiring audience notification */}
            {audience === 'hiring' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="bg-white/10 border border-white/20 rounded-xl p-6 max-w-md mx-auto backdrop-blur-sm"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-sm font-semibold text-white mb-1">We'll be in touch</p>
                    <p className="text-sm text-white/80">
                      We'll notify you of hiring updates. Keep an eye on your inbox for exclusive updates.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Return to home link - visible for both audiences */}
            <button
              onClick={resetToLanding}
              className="mt-6 text-white/70 hover:text-white text-sm underline underline-offset-4 transition-colors"
            >
              Return to home page
            </button>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section id="waitlist" className="py-20 px-6 bg-white dark:bg-[#0B1121]">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-md font-medium mb-6">
            <span className="w-2 h-2 bg-[#0D9488] rounded-full animate-pulse"></span>
            <span>Early Access  ·  Sign Up Today</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-display font-bold text-[#111827] dark:text-white mb-4">
            {audience === 'talent' ? 'Join as talent.' : 'Join as a company.'}
          </h2>
          <p className="text-lg text-[#6B7280] dark:text-gray-400 max-w-lg mx-auto">
            {audience === 'talent' 
              ? 'Be first to access verified remote opportunities. No fees. No spam. Just your next career move.'
              : 'Be first to access verified African talent. No recruitment fees. Just your next great hire.'}
          </p>
        </div>

        <motion.form
          onSubmit={handleSubmit}
          className="bg-[#F3F4F6] dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                Full name <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                placeholder={audience === 'talent' ? 'Amara Okafor' : 'John Doe'}
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                Email address <span className="text-red-500">*</span>
              </label>
              <Input
                type="email"
                placeholder="you@work.com"
                value={formData.email}
                onChange={(e) => handleEmailChange(e.target.value)}
                onBlur={handleEmailBlur}
                required
                className={`bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:ring-teal-500/20 ${
                  emailError ? 'border-red-500 focus:border-red-500' : 'focus:border-teal-500'
                }`}
              />
              {emailError && touched.email && (
                <p className="mt-1 text-sm text-red-500">{emailError}</p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
              Phone number (WhatsApp) <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              <CountryCodeSelect
                value={formData.countryCode}
                onChange={(code) => setFormData({ ...formData, countryCode: code })}
              />
              <Input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="8012345678"
                value={formData.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                required
                className="flex-1 bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
          </div>

          {audience === 'hiring' && (
            <>
              <div className="mb-6">
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Company name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="Your company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  required
                  className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Role you're hiring for <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g., UI/UX Designer, Frontend Developer"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                  className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
                />
              </div>
            </>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
              {audience === 'talent' ? 'Your skills' : 'Skills you\'re hiring for'} <span className="text-red-500">*</span>
            </label>
            <SkillsMultiSelect
              value={formData.skills}
              onChange={(skills) => {
                setFormData({ ...formData, skills });
                if (skills.length > 0) {
                  setError(null);
                }
              }}
              audience={audience}
            />
            {touched.skills && formData.skills.length === 0 && (
              <p className="mt-1 text-sm text-red-500">Please select at least one skill</p>
            )}
          </div>

          {/* Talent-specific fields */}
          {audience === 'talent' && (
            <>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                    Years of Experience <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.yearsOfExperience}
                    onChange={(e) => {
                      setFormData({ ...formData, yearsOfExperience: e.target.value });
                      setTouched({ ...touched, yearsOfExperience: true });
                    }}
                    onBlur={() => setTouched({ ...touched, yearsOfExperience: true })}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  >
                    <option value="">Select experience level</option>
                    {experienceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {touched.yearsOfExperience && !formData.yearsOfExperience && (
                    <p className="mt-1 text-sm text-red-500">Please select your experience level</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                    Seniority Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.seniorityLevel}
                    onChange={(e) => {
                      setFormData({ ...formData, seniorityLevel: e.target.value });
                      setTouched({ ...touched, seniorityLevel: true });
                    }}
                    onBlur={() => setTouched({ ...touched, seniorityLevel: true })}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  >
                    <option value="">Select seniority level</option>
                    {seniorityOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {touched.seniorityLevel && !formData.seniorityLevel && (
                    <p className="mt-1 text-sm text-red-500">Please select your seniority level</p>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                    LinkedIn Profile <span className="text-xs text-gray-500">(Optional)</span>
                  </label>
                  <Input
                    type="url"
                    placeholder="https://linkedin.com/in/yourprofile"
                    value={formData.linkedinUrl}
                    onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                    Dribbble Profile <span className="text-xs text-gray-500">(Optional)</span>
                  </label>
                  <Input
                    type="url"
                    placeholder="https://dribbble.com/yourprofile"
                    value={formData.dribbbleUrl}
                    onChange={(e) => setFormData({ ...formData, dribbbleUrl: e.target.value })}
                    className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
                  />
                </div>
              </div>
            </>
          )}

          {audience === 'hiring' && <div className="mb-8"></div>}

          <Button
            type="submit"
            disabled={isLoading || !isFormValid()}
            className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 text-lg font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving you to the Waitlist...
              </span>
            ) : audience === 'talent' ? (
              'Join Talent Waitlist'
            ) : (
              'Join Hiring Waitlist'
            )}
          </Button>

          <div className="mt-6 flex items-center justify-center gap-6 text-xs text-[#6B7280] dark:text-gray-500">
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{audience === 'talent' ? 'Join Waitlist for Free!' : 'Join Waitlist for Free'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-[#0D9488]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>No spam, ever</span>
            </div>
          </div>
        </motion.form>
      </div>
    </section>
  );
}