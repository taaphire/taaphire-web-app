'use client';

import { motion } from 'framer-motion';

const skillCategories = [
  {
    name: 'Engineering',
    icon: '💻',
    skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'Flutter', 'React Native', 'Django', 'Laravel', 'AWS', 'PostgreSQL', 'GraphQL'],
    color: 'teal',
  },
  {
    name: 'Design',
    icon: '🎨',
    skills: ['UI Design', 'UX Research', 'Figma', 'Product Design', 'Brand Design', 'Prototyping', 'Design Systems', 'Webflow', 'Interaction Design'],
    color: 'orange',
  },
  {
    name: 'Creative',
    icon: '✨',
    skills: ['Video Editing', 'Motion Graphics', 'Copywriting', 'Content Strategy', 'Photography', 'Illustration', '3D / Blender', 'Podcast Production'],
    color: 'amber',
  },
  {
    name: 'Remote Ops',
    icon: '🚀',
    skills: ['Project Management', 'Virtual Assistant', 'Customer Support', 'Data Analysis', 'SEO', 'Growth Marketing', 'Community Management'],
    color: 'teal',
  },
];

const colorClasses = {
  teal: {
    bg: 'bg-[#CCFBF1] dark:bg-[#0D9488]/10',
    border: 'border-[#0D9488]/20 dark:border-[#0D9488]/30',
    text: 'text-[#0F766E] dark:text-[#2DD4BF]',
    hover: 'hover:border-[#0D9488] dark:hover:border-[#2DD4BF]',
  },
  orange: {
    bg: 'bg-orange-50 dark:bg-[#F97316]/10',
    border: 'border-orange-200 dark:border-[#F97316]/30',
    text: 'text-[#EA580C] dark:text-[#FB923C]',
    hover: 'hover:border-[#F97316] dark:hover:border-[#FB923C]',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-[#FBBF24]/10',
    border: 'border-amber-200 dark:border-[#FBBF24]/30',
    text: 'text-[#D97706] dark:text-[#FCD34D]',
    hover: 'hover:border-[#FBBF24] dark:hover:border-[#FCD34D]',
  },
};

export function SkillsShowcase() {
  return (
    <section id="skills" className="py-10 px-6 bg-[#F3F4F6] dark:bg-[#0B1121]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-[#0D9488] rounded-full animate-pulse"></span>
              <span>Skills we're launching with</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-display font-bold text-[#111827] dark:text-white mb-4">
              Built for remote-first tech, design & creative work
            </h2>
            
            <p className="text-lg text-[#6B7280] dark:text-gray-400 max-w-2xl mx-auto">
              Don't see yours? Add it in the waitlist form — top-requested skills go into launch.
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {skillCategories.map((category, index) => {
            const colors = colorClasses[category.color as keyof typeof colorClasses];
            
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`${colors.bg} border ${colors.border} rounded-xl p-6 transition-all hover:shadow-lg`}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="text-3xl">{category.icon}</div>
                  <h3 className={`${colors.text} font-semibold text-sm uppercase tracking-wider`}>
                    {category.name}
                  </h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-current to-transparent opacity-20"></div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className={`px-4 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-full text-[#374151] dark:text-gray-300 text-sm ${colors.hover} transition-all cursor-default group`}
                    >
                      <span className="group-hover:text-[#111827] dark:group-hover:text-white transition-colors">{skill}</span>
                    </span>
                  ))}
                </div>
                
                <div className="mt-5 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-gray-500">
                    <span>{category.skills.length} skills</span>
                    <span className={`${colors.text} font-medium`}>High demand</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          <div className="text-center p-6 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl">
            <div className="text-3xl font-display font-bold text-[#0D9488] mb-2">40+</div>
            <div className="text-sm text-[#6B7280] dark:text-gray-400">Skills at launch</div>
          </div>
          <div className="text-center p-6 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl">
            <div className="text-3xl font-display font-bold text-[#F97316] mb-2">4</div>
            <div className="text-sm text-[#6B7280] dark:text-gray-400">Categories</div>
          </div>
          <div className="text-center p-6 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl">
            <div className="text-3xl font-display font-bold text-[#0D9488] mb-2">100%</div>
            <div className="text-sm text-[#6B7280] dark:text-gray-400">Remote-ready</div>
          </div>
          <div className="text-center p-6 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl">
            <div className="text-3xl font-display font-bold text-[#F97316] mb-2">3-10x</div>
            <div className="text-sm text-[#6B7280] dark:text-gray-400">Income multiplier</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}