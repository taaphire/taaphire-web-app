'use client';

import { motion } from 'framer-motion';

interface AudienceToggleProps {
  audience: 'talent' | 'hiring';
  setAudience: (audience: 'talent' | 'hiring') => void;
}

export function AudienceToggle({ audience, setAudience }: AudienceToggleProps) {
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-navy-900/90 backdrop-blur-md border border-gray-800 rounded-full p-1 flex items-center gap-1">
        <button
          onClick={() => setAudience('talent')}
          className={`relative px-6 py-2.5 rounded-full text-sm font-semibold transition-colors ${
            audience === 'talent' ? 'text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          {audience === 'talent' && (
            <motion.div
              layoutId="audience-pill"
              className="absolute inset-0 bg-teal-600 rounded-full"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            />
          )}
          <span className="relative z-10">I'm talent</span>
        </button>
        
        <button
          onClick={() => setAudience('hiring')}
          className={`relative px-6 py-2.5 rounded-full text-sm font-semibold transition-colors ${
            audience === 'hiring' ? 'text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          {audience === 'hiring' && (
            <motion.div
              layoutId="audience-pill"
              className="absolute inset-0 bg-teal-600 rounded-full"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            />
          )}
          <span className="relative z-10">I'm hiring</span>
        </button>
      </div>
    </div>
  );
}