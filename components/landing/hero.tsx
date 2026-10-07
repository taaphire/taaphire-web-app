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
      badge: '🌍 Hire the Next Talent. Become an EOR.',
      headline: (
        <>
          Hire Verified African Talent Compliantly.{' '}
          <span className="text-[#0D9488]">We Handle Everything EOR</span>{' '}
          <span className="text-[#F97316]">for Africa.</span>
        </>
      ),
      subhead:
        'Connect with verified African professionals while TaapHire supports the local employment, payroll, and compliance infrastructure.',
      ctaPrimary: 'Find Opportunities →',
      ctaSecondary: 'How It Works',
    },

    hiring: {
      badge: '🌍 Employer of Record for Africa',
      headline: (
        <>
          Hire in Africa.{' '}
          <span className="text-[#0D9488]">Without setting up</span>{' '}
          <span className="text-[#F97316]">a local entity.</span>
        </>
      ),
      subhead:
        'Hire and manage African talent while TaapHire handles employment contracts, payroll, statutory obligations, and local compliance across Africa.',
      ctaPrimary: 'Start Hiring in Africa →',
      ctaSecondary: 'How EOR Works',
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
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium mb-6">
              <span>{current.badge}</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl lg:text-6xl font-display font-extrabold text-[#111827] dark:text-white leading-[1.1] mb-6">
              {current.headline}
            </h1>

            {/* Subhead */}
            <p className="text-lg text-[#374151] dark:text-gray-400 mb-8 max-w-xl leading-relaxed">
              {current.subhead}
            </p>

            {/* CTA */}
            <div className="flex flex-wrap gap-4 mb-10">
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
                onClick={() =>
                  document
                    .getElementById('how-it-works')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                {current.ctaSecondary}
              </Button>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#6B7280] dark:text-gray-500">
              {(
                audience === 'hiring'
                  ? [
                      'Pan-African employment infrastructure',
                      'Local compliance support',
                      'Payroll administration',
                    ]
                  : [
                      'Global opportunities',
                      'Local employment support',
                      'Reliable payroll',
                    ]
              ).map((label) => (
                <div key={label} className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="#10B981"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414-1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — Visual */}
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
