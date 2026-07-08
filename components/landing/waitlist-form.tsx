'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SkillsMultiSelect } from '@/components/ui/skills-multi-select';
import { CountryCodeSelect } from '@/components/ui/country-code-select';

interface WaitlistFormProps {
  audience: 'talent' | 'hiring';
}

export function WaitlistForm({ audience }: WaitlistFormProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    countryCode: '+234',
    skills: [] as string[],
    company: '',
    role: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
          company: formData.company || undefined,
          role: formData.role || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Submission failed');
      }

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
      <section id="waitlist" className="py-20 px-6 bg-teal-500">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.6 }}
            className="w-20 h-20 bg-teal-500 rounded-full flex items-center justify-center mx-auto mb-8"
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
            <p className="text-lg text-gray-400 mb-8 max-w-md mx-auto">
              {audience === 'talent' 
                ? "We'll send you exclusive early access when we launch in your city. Get ready to discover opportunities that match your skills."
                : "We'll send you exclusive early access when we launch. Get ready to discover verified African talent."}
            </p>
            
            <div className="bg-navy-900/50 border border-teal-900/30 rounded-xl p-6 max-w-md mx-auto">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-teal-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white mb-1">Check your inbox</p>
                  <p className="text-sm text-gray-400">We've sent a confirmation to {formData.email}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section id="waitlist" className="py-20 px-6 bg-navy-900">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-950/30 border border-teal-800/50 text-teal-400 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse"></span>
            <span>Early Access · Limited Spots</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            {audience === 'talent' ? 'Join as talent.' : 'Join as a company.'}
          </h2>
          <p className="text-lg text-gray-400 max-w-lg mx-auto">
            {audience === 'talent' 
              ? 'Be first to access verified remote opportunities. No fees. No spam. Just your next career move.'
              : 'Be first to access verified African talent. No recruitment fees. Just your next great hire.'}
          </p>
        </div>

        <motion.form
          onSubmit={handleSubmit}
          className="bg-navy-900/50 border border-gray-800 rounded-xl p-8 backdrop-blur-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-950/30 border border-red-900/50 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-red-400">{error}</p>
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full name</label>
              <Input
                type="text"
                placeholder={audience === 'talent' ? 'Amara Okafor' : 'John Doe'}
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                className="bg-navy-950 border-gray-800 text-white placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email address</label>
              <Input
                type="email"
                placeholder="you@work.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="bg-navy-950 border-gray-800 text-white placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">Phone number</label>
            <div className="flex gap-3">
              <CountryCodeSelect
                value={formData.countryCode}
                onChange={(code) => setFormData({ ...formData, countryCode: code })}
              />
              <Input
                type="tel"
                placeholder="801 234 5678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="flex-1 bg-navy-950 border-gray-800 text-white placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
          </div>

          {audience === 'hiring' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">Company name</label>
              <Input
                type="text"
                placeholder="Your company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                required
                className="bg-navy-950 border-gray-800 text-white placeholder-gray-600 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
          )}

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {audience === 'talent' ? 'Your skills' : 'Skills you\'re hiring for'}
            </label>
            <SkillsMultiSelect
              value={formData.skills}
              onChange={(skills) => setFormData({ ...formData, skills })}
              audience={audience}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white py-6 text-lg font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Reserving your spot...
              </span>
            ) : audience === 'talent' ? (
              'Reserve my spot'
            ) : (
              'Get early access'
            )}
          </Button>

          <div className="mt-6 flex items-center justify-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-teal-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{audience === 'talent' ? 'Free forever for talent' : 'First 3 posts free'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-teal-500" fill="currentColor" viewBox="0 0 20 20">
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