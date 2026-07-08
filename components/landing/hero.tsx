'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface HeroProps {
  audience: 'talent' | 'hiring';
}

export function Hero({ audience }: HeroProps) {
  const content = {
    talent: {
      badge: '🚀 Launching Q1 2026 · Africa-built, world-ready',
      headline: (
        <>
          Your next opportunity is{' '}
          <span className="text-teal-500">one</span>{' '}
          <span className="text-orange-500">tap</span> away.
        </>
      ),
      subhead:
        'Build a profile once. Get matched with companies hiring for your exact skills — worldwide, remote, and paid in your currency of choice.',
      ctaPrimary: 'Reserve my spot →',
      ctaSecondary: 'See how it works',
    },
    hiring: {
      badge: 'Find verified talent in 48 hours',
      headline: (
        <>
          Hire <span className="text-teal-500">Africa's best</span>{' '}
          <span className="text-orange-500">remote talent</span>
        </>
      ),
      subhead:
        'Post a job once. Swipe through pre-vetted African professionals. Hire compliantly with built-in Employer of Record infrastructure.',
      ctaPrimary: 'Get early access →',
      ctaSecondary: 'View talent pool',
    },
  };

  const current = content[audience];

  return (
    <section className="relative pt-32 pb-20 px-6 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-teal-950/20 via-navy-950 to-navy-950 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-950/30 border border-teal-800/50 text-teal-400 text-sm font-medium mb-6">
              <span>{current.badge}</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-display font-bold text-white leading-tight mb-6">
              {current.headline}
            </h1>

            <p className="text-xl text-gray-400 mb-8 max-w-xl">
              {current.subhead}
            </p>

            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                className="bg-teal-500 hover:bg-teal-600 text-white px-8"
                onClick={() => document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })}
              >
                {current.ctaPrimary}
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="border-gray-700 text-white hover:bg-gray-800"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              >
                {current.ctaSecondary}
              </Button>
            </div>

            <div className="mt-12 flex items-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Verified profiles</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>No fees for talent</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Android first</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="bg-navy-900/50 border border-gray-800 rounded-2xl p-8">
              <div className="aspect-square rounded-xl bg-gradient-to-br from-teal-950/50 to-orange-950/50 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">📱</div>
                  <p className="text-gray-400">Swipe card stack coming soon</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}