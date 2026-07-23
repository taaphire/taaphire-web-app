'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface HowItWorksProps {
  audience: 'talent' | 'hiring';
}

export function HowItWorks({ audience }: HowItWorksProps) {
  const content = {
    talent: {
      title: 'How it works',
      subtitle: 'From signup to hired in 48 hours',
      steps: [
        {
          number: '01',
          title: 'Create your profile',
          description: 'Add your skills, experience, and portfolio. Takes less than 5 minutes.',
          icon: '👤',
        },
        {
          number: '02',
          title: 'Swipe through opportunities',
          description: 'Discover verified remote jobs from top companies. Swipe right on ones you love.',
          icon: '👉',
        },
        {
          number: '03',
          title: 'Get matched instantly',
          description: 'When a company swipes right on you too, it\'s a match. We notify both of you.',
          icon: '🎯',
        },
        {
          number: '04',
          title: 'Start working',
          description: 'Chat directly, agree on terms, and start earning. We handle the compliance.',
          icon: '💼',
        },
      ],
    },
    hiring: {
      title: 'How it works',
      subtitle: 'Find and hire verified talent in 48 hours',
      steps: [
        {
          number: '01',
          title: 'Post your job',
          description: 'Describe the role, skills needed, and budget. Takes less than 5 minutes.',
          icon: '📝',
        },
        {
          number: '02',
          title: 'Swipe through talent',
          description: 'Browse pre-vetted African professionals. Swipe right on candidates you want to hire.',
          icon: '👉',
        },
        {
          number: '03',
          title: 'Get matched instantly',
          description: 'When talent swipes right on you too, it\'s a match. We notify both of you.',
          icon: '🎯',
        },
        {
          number: '04',
          title: 'Hire compliantly',
          description: 'Chat directly, agree on terms, and onboard. We handle cross-border compliance.',
          icon: '✅',
        },
      ],
    },
  };

  const current = content[audience];

  return (
    <section id="how-it-works" className="py-8 px-6 bg-white dark:bg-[#0B1121]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-[#111827] dark:text-white mb-4">
              {current.title}
            </h2>
            <p className="text-lg text-[#6B7280] dark:text-gray-400">
              {current.subtitle}
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {current.steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-[#F3F4F6] dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:border-[#0D9488]/50 dark:hover:border-[#0D9488]/50 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl">{step.icon}</span>
                <span className="text-4xl font-display font-bold text-[#0D9488]/20 dark:text-[#0D9488]/30">
                  {step.number}
                </span>
              </div>
              <h3 className="text-xl font-display font-bold text-[#111827] dark:text-white mb-3">
                {step.title}
              </h3>
              <p className="text-[#6B7280] dark:text-gray-400 text-sm leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* FIXED: CTA Button - Now links to /signup instead of scrolling to non-existent waitlist */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link href="/signup">
            <Button
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all shadow-lg shadow-[#0D9488]/20"
            >
              {audience === 'talent' ? 'Get started now →' : 'Post your first job →'}
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}