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
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    text: 'text-teal-600',
    hover: 'hover:border-teal-400 hover:bg-teal-100',
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-600',
    hover: 'hover:border-orange-400 hover:bg-orange-100',
  },
  amber: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-600',
    hover: 'hover:border-amber-400 hover:bg-amber-100',
  },
};

export function SkillsShowcase() {
  return (
    <section id="skills" className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></span>
              <span>Skills we're launching with</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              Built for remote-first tech, design & creative work
            </h2>
            
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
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
                      className={`px-4 py-2 bg-white border border-gray-200 rounded-full text-gray-700 text-sm ${colors.hover} transition-all cursor-default group`}
                    >
                      <span className="group-hover:text-gray-900 transition-colors">{skill}</span>
                    </span>
                  ))}
                </div>
                
                <div className="mt-5 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-500">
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
          <div className="text-center p-6 bg-gray-50 border border-gray-200 rounded-xl">
            <div className="text-3xl font-display font-bold text-teal-600 mb-2">40+</div>
            <div className="text-sm text-gray-600">Skills at launch</div>
          </div>
          <div className="text-center p-6 bg-gray-50 border border-gray-200 rounded-xl">
            <div className="text-3xl font-display font-bold text-orange-600 mb-2">4</div>
            <div className="text-sm text-gray-600">Categories</div>
          </div>
          <div className="text-center p-6 bg-gray-50 border border-gray-200 rounded-xl">
            <div className="text-3xl font-display font-bold text-teal-600 mb-2">100%</div>
            <div className="text-sm text-gray-600">Remote-ready</div>
          </div>
          <div className="text-center p-6 bg-gray-50 border border-gray-200 rounded-xl">
            <div className="text-3xl font-display font-bold text-orange-600 mb-2">3-10x</div>
            <div className="text-sm text-gray-600">Income multiplier</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}