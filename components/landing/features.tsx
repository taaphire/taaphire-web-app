'use client';

import { motion } from 'framer-motion';

interface FeaturesProps {
  audience: 'talent' | 'hiring';
}

export function Features({ audience }: FeaturesProps) {
  const features = {
    talent: [
      {
        icon: '📄',
        title: 'Locally Compliant Employment',
        description:
          'Get employed through TaapHire under compliant local employment arrangements in your country.',
      },
      {
        icon: '💰',
        title: 'Reliable Payroll',
        description:
          'Receive your salary on time while TaapHire manages payroll, deductions, and employment administration.',
      },
      {
        icon: '🛡️',
        title: 'Employment Protection',
        description:
          'Work under formal employment agreements with clear terms, benefits, and documented employment conditions.',
      },
      {
        icon: '🌍',
        title: 'Work With Global Companies',
        description:
          'Access international employers without requiring them to establish a local entity in your country.',
      },
    ],

    hiring: [
      {
        icon: '🌍',
        title: 'Hire Across Africa',
        description:
          'Employ professionals across African markets without setting up a local legal entity in every country.',
      },
      {
        icon: '⚖️',
        title: 'EOR & Compliance',
        description:
          'TaapHire manages employment contracts, statutory requirements, payroll, and local employment compliance.',
      },
      {
        icon: '💰',
        title: 'Payroll & Payments',
        description:
          'Centralize international payroll and employee payments while we handle local employment administration.',
      },
      {
        icon: '🚀',
        title: 'Hire Without the Entity',
        description:
          'Expand your team into Africa faster without the complexity and cost of establishing local subsidiaries.',
      },
    ],
  };

  const currentFeatures = features[audience];

  return (
    <section id="features" className="py-8 px-6 bg-white dark:bg-[#0B1121]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-[#0D9488] dark:text-[#2DD4BF] text-sm font-semibold uppercase tracking-wider mb-3">
            Why TaapHire
          </div>

          <h2 className="text-4xl md:text-5xl font-display font-bold text-[#111827] dark:text-white mb-4">
            {audience === 'talent'
              ? 'Access Remote Africa Talent. You dont need  a Local Entity.'
              : 'Hire in Africa. We handle the employment compliance infrastructure.'}
          </h2>

          <p className="text-xl text-[#6B7280] dark:text-gray-400 max-w-3xl mx-auto">
            {audience === 'talent'
              ? 'TaapHire connects you with verified talent while handling the employment, payroll, and compliance infrastructure behind your work.'
              : 'Hire and manage African professionals without setting up local entities. TaapHire handles employment, payroll, compliance, and workforce administration.'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentFeatures.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-[#F3F4F6] dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl p-6 hover:border-[#0D9488]/50 dark:hover:border-[#0D9488]/50 transition-all"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>

              <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">
                {feature.title}
              </h3>

              <p className="text-[#6B7280] dark:text-gray-400 text-sm">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
