'use client';

import { motion } from 'framer-motion';

interface FeaturesProps {
  audience: 'talent' | 'hiring';
}

export function Features({ audience }: FeaturesProps) {
  const features = {
    talent: [
      {
        icon: '📱',
        title: 'Android First',
        description: 'Built for the devices you actually use. Light, fast, and data-conscious.',
      },
      {
        icon: '✓',
        title: 'Verified Profiles',
        description: 'Every company verified. No scams, no fake jobs, just real opportunities.',
      },
      {
        icon: '',
        title: 'Earn in Dollars',
        description: 'Access global rates. Our talent earns 3-10x local salaries on average.',
      },
      {
        icon: '⚡',
        title: '48-Hour Hiring',
        description: 'From swipe to hire in 2 days. No more 6-week recruitment cycles.',
      },
    ],
    hiring: [
      {
        icon: '🎯',
        title: 'Pre-Vetted Talent',
        description: 'Every professional verified. Skills-tested and portfolio-reviewed.',
      },
      {
        icon: '🌍',
        title: 'Compliance Built-In',
        description: 'Employer of Record infrastructure for seamless cross-border hiring.',
      },
      {
        icon: '💼',
        title: 'Quality Over Quantity',
        description: 'Swipe through matched candidates, not hundreds of irrelevant CVs.',
      },
      {
        icon: '🚀',
        title: 'Hire in 48 Hours',
        description: 'From post to hire in 2 days. Our fastest match was 6 hours.',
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
            {audience === 'talent' ? 'Built for African talent' : 'Built for smart hiring'}
          </h2>
          <p className="text-xl text-[#6B7280] dark:text-gray-400 max-w-2xl mx-auto">
            {audience === 'talent' 
              ? 'Everything you need to access global opportunities, designed for how you actually work.'
              : 'Everything you need to discover and hire exceptional African talent, compliantly.'}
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
              <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">{feature.title}</h3>
              <p className="text-[#6B7280] dark:text-gray-400 text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}