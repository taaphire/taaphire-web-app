'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useDrag } from '@use-gesture/react';

interface SwipeCardProps {
  card: any;
  onSwipe: (direction: 'left' | 'right' | 'up' | 'down') => void;
  onViewDetails?: () => void;
  type: 'job' | 'talent';
}

export function SwipeCard({ card, onSwipe, onViewDetails, type }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  
  const opacityLike = useTransform(x, [0, 100], [0, 1]);
  const opacityNope = useTransform(x, [-100, 0], [1, 0]);
  const opacitySuper = useTransform(y, [-100, 0], [1, 0]);
  const opacitySave = useTransform(y, [0, 100], [0, 1]);

  const isDragging = useRef(false);

  const bind = useDrag(
    ({ down, movement: [mx, my] }) => {
      isDragging.current = down;
      if (down) {
        x.set(mx);
        y.set(my);
      } else {
        if (mx > 100) {
          animate(x, 500, { duration: 0.2 });
          setTimeout(() => onSwipe('right'), 200);
        } else if (mx < -100) {
          animate(x, -500, { duration: 0.2 });
          setTimeout(() => onSwipe('left'), 200);
        } else if (my < -100) {
          animate(y, -500, { duration: 0.2 });
          setTimeout(() => onSwipe('up'), 200);
        } else if (my > 100) {
          animate(y, 500, { duration: 0.2 });
          setTimeout(() => onSwipe('down'), 200);
        } else {
          animate(x, 0, { type: 'spring', stiffness: 300, damping: 20 });
          animate(y, 0, { type: 'spring', stiffness: 300, damping: 20 });
        }
      }
    },
    { filterTaps: true, bounds: { left: -200, right: 200, top: -200, bottom: 200 } }
  );

  return (
    <motion.div
      {...(bind() as any)} // ✅ Cast to any to resolve use-gesture + framer-motion type conflict
      style={{ x, y, rotate, touchAction: 'none' }}
      className="absolute w-full max-w-md h-[520px] bg-white dark:bg-[#111827] rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 cursor-grab active:cursor-grabbing overflow-hidden select-none flex flex-col"
    >
      {/* Overlays */}
      <motion.div style={{ opacity: opacityLike }} className="absolute top-6 left-6 z-20 border-4 border-green-500 text-green-500 font-black text-3xl px-4 py-2 rounded-xl transform -rotate-12 bg-white/10 backdrop-blur-sm pointer-events-none">
        INTERESTED
      </motion.div>
      <motion.div style={{ opacity: opacityNope }} className="absolute top-6 right-6 z-20 border-4 border-red-500 text-red-500 font-black text-3xl px-4 py-2 rounded-xl transform rotate-12 bg-white/10 backdrop-blur-sm pointer-events-none">
        PASS
      </motion.div>
      <motion.div style={{ opacity: opacitySuper }} className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 border-4 border-blue-500 text-blue-500 font-black text-2xl px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm pointer-events-none">
        SUPER LIKE
      </motion.div>
      <motion.div style={{ opacity: opacitySave }} className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 border-4 border-yellow-500 text-yellow-500 font-black text-2xl px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm pointer-events-none">
        SAVE
      </motion.div>

      {/* Card Header */}
      <div className="h-48 bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#115E59] flex items-center justify-center relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <span className="text-7xl text-white/20 font-bold drop-shadow-lg">
          {type === 'job' ? '💼' : '👤'}
        </span>
        
        {/* Match Score Badge */}
        {card.matchScore !== undefined && (
          <div className="absolute top-4 right-4 bg-white/90 dark:bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-green-200 dark:border-green-800">
            <span className="text-xs font-bold text-green-600 dark:text-green-400">
              {card.matchScore}% Match
            </span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="flex-1 p-6 flex flex-col justify-between relative">
        <div>
          {/* Clickable Title for Preview */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails?.();
            }}
            className="text-2xl font-bold text-[#111827] dark:text-white mb-2 hover:text-[#0D9488] dark:hover:text-[#2DD4BF] transition-colors flex items-center gap-2 group text-left w-full"
          >
            <span className="line-clamp-2">{card.title || card.fullName}</span>
            <svg className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </button>
          
          <p className="text-[#6B7280] dark:text-gray-400 text-sm line-clamp-3 mb-4">
            {card.description || card.bio || 'No description available.'}
          </p>
          
          {card.skills && card.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {card.skills.slice(0, 4).map((skill: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold rounded-full border border-[#0D9488]/10">
                  {skill}
                </span>
              ))}
              {card.skills.length > 4 && (
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-semibold rounded-full">
                  +{card.skills.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>
        
        {/* Footer / Rate / Location */}
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#111827] dark:text-white">
            <span className="text-[#0D9488]">{card.rate || card.budget}</span>
            <span className="text-gray-300 dark:text-gray-700">•</span>
            <span className="text-gray-500 dark:text-gray-400">{card.location || 'Remote'}</span>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails?.();
            }}
            className="text-xs font-bold text-[#0D9488] hover:text-[#0F766E] dark:text-[#2DD4BF] dark:hover:text-[#14B8A6] flex items-center gap-1 transition-colors"
          >
            View Details
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}