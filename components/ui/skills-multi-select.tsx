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

  const toggleSkill = (skill: string) => {
    if (value.includes(skill)) {
      onChange(value.filter(s => s !== skill));
    } else {
      onChange([...value, skill]);
    }
  };

  return (
    <div className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'bg-navy-950 border border-gray-800 rounded-lg px-4 py-3 text-white cursor-pointer min-h-[48px]',
          'focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all',
          isOpen && 'border-teal-500'
        )}
      >
        {value.length === 0 ? (
          <span className="text-gray-600">
            Search: React, Figma, Motion, Copywriting...
          </span>
        ) : (
          <div className="flex flex-wrap gap-2">
            {value.map(skill => (
              <span
                key={skill}
                className="bg-teal-950/50 text-teal-400 border border-teal-800/50 px-3 py-1 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className={cn(
              'w-5 h-5 text-gray-500 transition-transform',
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
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-20 w-full mt-2 bg-navy-900 border border-gray-800 rounded-lg shadow-xl max-h-64 overflow-y-auto">
            {Object.entries(skillsData).map(([category, skills]) => (
              <div key={category} className="p-3 border-b border-gray-800 last:border-0">
                <div className="text-xs text-teal-500 font-semibold mb-2 uppercase tracking-wider">
                  {category}
                </div>
                {skills.map(skill => (
                  <label
                    key={skill}
                    className="flex items-center gap-3 py-2 cursor-pointer hover:bg-navy-800 px-2 rounded transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={value.includes(skill)}
                      onChange={() => toggleSkill(skill)}
                      className="w-4 h-4 accent-teal-500 rounded cursor-pointer"
                    />
                    <span className="text-white text-sm flex-1">{skill}</span>
                    {value.includes(skill) && (
                      <svg
                        className="w-5 h-5 text-teal-500"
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
        </>
      )}
    </div>
  );
}