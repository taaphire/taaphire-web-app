'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SkillsMultiSelectProps {
  value: string[];
  onChange: (skills: string[]) => void;
  audience: 'talent' | 'hiring';
}

const skillsData = {
  Engineering: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'Django', 'Laravel', 'NestJS', 'Flutter', 'React Native', 'Go', 'Rust', 'PostgreSQL', 'GraphQL', 'AWS', 'DevOps', 'Solidity', 'AI / ML'],
  Design: ['UI Design', 'UX Research', 'Figma', 'Product Design', 'Design Systems', 'Prototyping', 'Webflow', 'Framer', 'Interaction Design'],
  Creative: ['Brand Identity', 'Illustration', 'Motion Graphics', '3D / Blender', 'Video Editing', 'Photography', 'Copywriting', 'Content Strategy', 'Social Media', 'Podcast Production'],
  'Remote Ops': ['Project Management', 'Community', 'Customer Support', 'Sales Dev', 'Data Analysis', 'SEO', 'Growth Marketing', 'Virtual Assistant'],
};

export function SkillsMultiSelect({ value, onChange, audience }: SkillsMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customSkill, setCustomSkill] = useState('');

  const toggleSkill = (skill: string) => {
    if (value.includes(skill)) {
      onChange(value.filter(s => s !== skill));
    } else {
      onChange([...value, skill]);
    }
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setCustomSkill('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomSkill();
    }
  };

  return (
    <div className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-[#111827] dark:text-white cursor-pointer min-h-[48px]',
          'focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all',
          isOpen && 'border-teal-500'
        )}
      >
        {value.length === 0 ? (
          <span className="text-gray-400 dark:text-gray-500">
            Search: React, Figma, Motion, Copywriting...
          </span>
        ) : (
          <div className="flex flex-wrap gap-2">
            {value.map(skill => (
              <span
                key={skill}
                className="bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0D9488]/20 dark:border-[#0D9488]/30 px-3 py-1 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className={cn(
              'w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform',
              isOpen && 'rotate-180'
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-[70] w-full mt-2 bg-white dark:bg-[#111827] border border-gray-300 dark:border-gray-700 rounded-lg shadow-xl max-h-[500px] overflow-hidden flex flex-col">
            {/* Custom Skill Input - FIXED POSITION WITH SOLID BACKGROUND */}
            <div className="flex-shrink-0 p-4 bg-gradient-to-r from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827] border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <div className="text-sm font-semibold text-[#111827] dark:text-white">
                  Add Custom Skill
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="e.g., Blockchain Development, Data Engineering..."
                  className="flex-1 px-3 py-2 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-md text-sm text-[#111827] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  disabled={!customSkill.trim()}
                  className="px-4 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Add Skill
                </button>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-2">
                Don't see your skill? Add it here. Press Enter or click Add.
              </p>
            </div>

            {/* Predefined Skills - SCROLLABLE AREA */}
            <div className="flex-1 overflow-y-auto">
              {Object.entries(skillsData).map(([category, skills]) => (
                <div key={category} className="p-3 border-b border-gray-200 dark:border-gray-800 last:border-0">
                  <div className="text-xs text-[#0D9488] dark:text-[#2DD4BF] font-semibold mb-2 uppercase tracking-wider">
                    {category}
                  </div>
                  {skills.map(skill => (
                    <label
                      key={skill}
                      className="flex items-center gap-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 px-2 rounded transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={value.includes(skill)}
                        onChange={() => toggleSkill(skill)}
                        className="w-4 h-4 accent-[#0D9488] rounded cursor-pointer"
                      />
                      <span className="text-[#111827] dark:text-white text-sm flex-1">{skill}</span>
                      {value.includes(skill) && (
                        <svg
                          className="w-5 h-5 text-[#0D9488]"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}