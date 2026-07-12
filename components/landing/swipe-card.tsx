'use client';

import { useState, useRef } from 'react';
import { motion, useMotionValue, useTransform, PanInfo, AnimatePresence } from 'framer-motion';

interface CardData {
  id: string;
  type: 'job' | 'talent';
  image: string;
  name: string;
  subtitle: string;
  location: string;
  experience: string;
  skills: string[];
  rate: string;
  verified: boolean;
  badge: string;
}

interface SwipeCardProps {
  card: CardData;
  index: number;
  isTop: boolean;
  isExiting: boolean;
  exitDirection: 'left' | 'right' | null;
  onSwipe: (direction: 'left' | 'right') => void;
  audience: 'talent' | 'hiring';
  showSwipeHint?: boolean;
}

export function SwipeCard({
  card,
  index,
  isTop,
  isExiting,
  exitDirection,
  onSwipe,
  audience,
  showSwipeHint = false,
}: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const [dragState, setDragState] = useState<'left' | 'right' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Transform for stamp opacity based on drag distance
  const skipOpacity = useTransform(x, [-100, 0], [1, 0]);
  const matchOpacity = useTransform(x, [0, 100], [0, 1]);

  // Slanted stack effect: cards offset sideways with rotation
  const stackOffsetX = index * 15; // Horizontal offset for slanted effect
  const stackOffsetY = index * 10; // Vertical offset
  const stackScale = 1 - index * 0.05; // Scale down for back cards
  const stackRotate = index * 18; // Slight rotation for each back card
  const stackOpacity = 1 - index * 0.15; // Fade back cards

  const handleDragEnd = (_: any, info: PanInfo) => {
    const threshold = 100;
    const velocity = info.velocity.x;
    const offset = info.offset.x;

    if (offset > threshold || velocity > 500) {
      onSwipe('right');
    } else if (offset < -threshold || velocity < -500) {
      onSwipe('left');
    }
    setDragState(null);
  };

  // Exit animation values
  const exitX = exitDirection === 'right' ? 600 : exitDirection === 'left' ? -600 : 0;
  const exitRotate = exitDirection === 'right' ? 25 : exitDirection === 'left' ? -25 : 0;

  return (
    <motion.div
      ref={containerRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{
        x: isExiting ? exitX : isTop ? x : stackOffsetX,
        rotate: isExiting ? exitRotate : isTop ? rotate : stackRotate,
        scale: isExiting ? 1 : stackScale,
        y: isExiting ? 0 : stackOffsetY,
        zIndex: 10 - index,
        opacity: isExiting ? 1 : stackOpacity,
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: isExiting ? 1 : stackOpacity,
        scale: isExiting ? 1 : stackScale,
        y: isExiting ? 0 : stackOffsetY,
        x: isExiting ? exitX : isTop ? x : stackOffsetX,
        rotate: isExiting ? exitRotate : isTop ? rotate : stackRotate,
      }}
      exit={{
        x: exitX,
        rotate: exitRotate,
        opacity: 0,
        transition: { duration: 0.4, ease: 'easeOut' },
      }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragStart={() => setDragState(null)}
      onDrag={(_, info) => {
        if (info.offset.x > 50) setDragState('right');
        else if (info.offset.x < -50) setDragState('left');
        else setDragState(null);
      }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: isTop ? 1.02 : stackScale }}
    >
      <div className="relative w-full h-full bg-white dark:bg-[#111827] rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700">
        {/* Swipe Hint Arrow - Animated Left Arrow */}
        {showSwipeHint && isTop && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: 1, 
                x: [-20, -10, -20],
              }}
              exit={{ opacity: 0, x: -30 }}
              transition={{
                x: {
                  repeat: Infinity,
                  duration: 1.5,
                  ease: "easeInOut"
                },
                opacity: { duration: 0.3 }
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-30 pointer-events-none"
            >
              <div className="flex flex-col items-center gap-2">
                {/* Arrow Icon */}
                <motion.div
                  animate={{
                    x: [-5, 5, -5],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.5,
                    ease: "easeInOut"
                  }}
                  className="w-12 h-12 bg-white/95 dark:bg-[#111827]/95 rounded-full shadow-lg flex items-center justify-center border-2 border-gray-300 dark:border-gray-600"
                >
                  <svg 
                    className="w-6 h-6 text-[#EF4444]" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2.5} 
                      d="M15 19l-7-7 7-7" 
                    />
                  </svg>
                </motion.div>
                {/* Hint Text */}
                <span className="text-xs font-semibold text-[#EF4444] bg-white/95 dark:bg-[#111827]/95 px-3 py-1.5 rounded-full shadow-md whitespace-nowrap">
                  Swipe to pass
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* --- IMAGE SECTION --- */}
        <div className="relative h-[55%] bg-gradient-to-br from-[#0D9488]/20 to-[#F97316]/20 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.image}
            alt={card.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />

          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          {/* Verified Badge — Top Left */}
          {card.verified && (
            <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 bg-[#10B981] rounded-full shadow-lg">
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-xs font-semibold text-white">Verified</span>
            </div>
          )}

          {/* Status Badge — Top Right */}
          <div className="absolute top-4 right-4 px-3 py-1.5 bg-white/95 backdrop-blur-sm rounded-full shadow-md">
            <span className="text-xs font-semibold text-[#111827]">{card.badge}</span>
          </div>

          {/* MATCH / SKIP Stamps — Appear during drag */}
          {isTop && (
            <>
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                style={{ opacity: matchOpacity }}
              >
                <div className="px-8 py-4 border-4 border-[#0D9488] rounded-2xl -rotate-12 bg-white/90 backdrop-blur-sm">
                  <span className="font-display font-extrabold text-5xl text-[#0D9488] tracking-wider">
                    MATCH
                  </span>
                </div>
              </motion.div>

              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                style={{ opacity: skipOpacity }}
              >
                <div className="px-8 py-4 border-4 border-[#EF4444] rounded-2xl rotate-12 bg-white/90 backdrop-blur-sm">
                  <span className="font-display font-extrabold text-5xl text-[#EF4444] tracking-wider">
                    SKIP
                  </span>
                </div>
              </motion.div>
            </>
          )}
        </div>

        {/* --- CONTENT SECTION --- */}
        <div className="p-5 h-[45%] flex flex-col">
          {/* Header */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-xl text-[#111827] dark:text-white truncate">
                {card.name}
              </h3>
              <p className="text-sm text-[#374151] dark:text-gray-400 truncate">{card.subtitle}</p>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-gray-500 mb-3">
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {card.location}
            </span>
            <span>·</span>
            <span>{card.experience}</span>
          </div>

          {/* Skills */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {card.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-medium rounded-full"
              >
                {skill}
              </span>
            ))}
            {card.skills.length > 3 && (
              <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-[#6B7280] dark:text-gray-400 text-xs font-medium rounded-full">
                +{card.skills.length - 3}
              </span>
            )}
          </div>

          {/* Rate — pushed to bottom */}
          <div className="mt-auto pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <span className="font-mono font-semibold text-[#0D9488] dark:text-[#2DD4BF] text-base">
              {card.rate}
            </span>
            <span className="text-xs text-[#6B7280] dark:text-gray-500">
              {audience === 'talent' ? 'Salary' : 'Expected'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}