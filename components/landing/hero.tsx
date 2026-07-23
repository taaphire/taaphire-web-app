'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SwipeCardStack } from './swipe-card-stack';

interface HeroProps {
  audience: 'talent' | 'hiring';
}

export function Hero({ audience }: HeroProps) {
  const content = {
    talent: {
      badge: '🚀 Africa-built, world-ready',
      headline: (
        <>
          Your next opportunity is{' '}
          <span className="text-[#0D9488]">one</span>{' '}
          <span className="text-[#F97316]">tap</span> away.
        </>
      ),
      subhead:
        'Build a profile once. Get matched with companies hiring for your exact skills — worldwide, remote, and paid in your currency of choice.',
      ctaPrimary: 'Sign Up Today →',
      ctaSecondary: 'See how it works',
    },
    hiring: {
      badge: '✨ Find verified talent in 48 hours',
      headline: (
        <>
          Hire <span className="text-[#0D9488]">Africa&apos;s best</span>{' '}
          <span className="text-[#F97316]">remote talent without hassle</span>
        </>
      ),
      subhead:
        'Post a job once. Swipe through pre-vetted African professionals. Hire compliantly with built-in Employer of Record infrastructure.',
      ctaPrimary: 'Sign Up Today →', // Updated for consistency
      ctaSecondary: 'Talent Package',
    },
  };

  const current = content[audience];

  return (
    <section className="relative pt-24 pb-12 px-6 overflow-hidden bg-white dark:bg-[#0B1121]">
      {/* Subtle radial accent */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#0D9488]/5 dark:bg-[#0D9488]/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left — Copy */}
          <motion.div
            key={audience}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium mb-6">
              <span>{current.badge}</span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-display font-extrabold text-[#111827] dark:text-white leading-[1.1] mb-6">
              {current.headline}
            </h1>

            <p className="text-lg text-[#374151] dark:text-gray-400 mb-8 max-w-xl leading-relaxed">
              {current.subhead}
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              {/* FIXED: Wrapped in Link to route to /signup instead of scrolling */}
              <Link href="/signup">
                <Button 
                  size="lg" 
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 shadow-lg shadow-[#0D9488]/20"
                >
                  {current.ctaPrimary}
                </Button>
              </Link>
              
              <Button 
                size="lg" 
                variant="outline"
                className="border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              >
                {current.ctaSecondary}
              </Button>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#6B7280] dark:text-gray-500">
              {[
                { label: 'Verified profiles', color: '#10B981' },
                { label: 'No fees for talent', color: '#10B981' },
                { label: 'Android first', color: '#10B981' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill={item.color} viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — Swipe Card Stack */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-center"
          >
            <SwipeCardStack audience={audience} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}