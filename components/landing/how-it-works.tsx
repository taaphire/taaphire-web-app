'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface HowItWorksProps {
  audience: 'talent' | 'hiring';
}

export function HowItWorks({ audience }: HowItWorksProps) {
  const hiringSteps = [
    {
      number: '01',
      title: 'Tell us who you need',
      description:
        'Share the role, skills, location, compensation, and employment requirements for the person you want to hire in Africa.',
      icon: '🎯',
    },
    {
      number: '02',
      title: 'Find the right talent',
      description:
        'Access qualified African professionals through TaapHire and select the candidate who best fits your team and role.',
      icon: '👥',
    },
    {
      number: '03',
      title: 'Make the hire',
      description:
        'Agree on the role, compensation, and employment terms. TaapHire prepares the compliant employment arrangement.',
      icon: '🤝',
    },
    {
      number: '04',
      title: 'TaapHire handles the rest',
      description:
        'We manage employment contracts, payroll, statutory obligations, and local compliance while you manage the employee and their work.',
      icon: '🛡️',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-8 px-6 bg-white dark:bg-[#0B1121]"
    >
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="text-[#0D9488] dark:text-[#2DD4BF] text-sm font-semibold uppercase tracking-wider mb-3">
              How TaapHire Works
            </div>

            <h2 className="text-4xl md:text-5xl font-display font-bold text-[#111827] dark:text-white mb-4">
              Hire in Africa. We handle the employment.
            </h2>

            <p className="text-lg text-[#6B7280] dark:text-gray-400 max-w-3xl mx-auto">
              Build your African team without setting up local entities.
              TaapHire manages the employment infrastructure while you focus
              on managing your people and growing your business.
            </p>
          </motion.div>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {hiringSteps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-[#F3F4F6] dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:border-[#0D9488]/50 dark:hover:border-[#0D9488]/50 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl">
                  {step.icon}
                </span>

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

        {/* CTA */}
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
              Start Hiring in Africa →
            </Button>
          </Link>
        </motion.div>

      </div>
    </section>
  );
}
