'use client';

import { useState, useRef } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';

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
}

export function SwipeCard({
  card,
  index,
  isTop,
  isExiting,
  exitDirection,
  onSwipe,
  audience,
}: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const [dragState, setDragState] = useState<'left' | 'right' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Transform for stamp opacity based on drag distance
  const skipOpacity = useTransform(x, [-100, 0], [1, 0]);
  const matchOpacity = useTransform(x, [0, 100], [0, 1]);

  // Stack effect: back cards are smaller and offset down
  const stackOffset = index * 12;
  const stackScale = 1 - index * 0.04;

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
        x: isExiting ? exitX : isTop ? x : 0,
        rotate: isExiting ? exitRotate : isTop ? rotate : 0,
        scale: isExiting ? 1 : stackScale,
        y: isExiting ? 0 : stackOffset,
        zIndex: 10 - index,
      }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: 1,
        scale: isExiting ? 1 : stackScale,
        y: isExiting ? 0 : stackOffset,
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
      <div className="relative w-full h-full bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200">
        {/* --- IMAGE SECTION --- */}
        <div className="relative h-[55%] bg-gradient-to-br from-[#0D9488]/20 to-[#F97316]/20 overflow-hidden">
          {/* Placeholder for your image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.image}
            alt={card.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback gradient if image fails to load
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
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ opacity: matchOpacity }}
              >
                <div className="px-6 py-3 border-4 border-[#10B981] rounded-xl -rotate-12">
                  <span className="font-display font-extrabold text-4xl text-[#10B981] tracking-wider">
                    MATCH
                  </span>
                </div>
              </motion.div>

              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ opacity: skipOpacity }}
              >
                <div className="px-6 py-3 border-4 border-[#EF4444] rounded-xl rotate-12">
                  <span className="font-display font-extrabold text-4xl text-[#EF4444] tracking-wider">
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
              <h3 className="font-display font-bold text-xl text-[#111827] truncate">
                {card.name}
              </h3>
              <p className="text-sm text-[#374151] truncate">{card.subtitle}</p>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-2 text-xs text-[#6B7280] mb-3">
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
                className="px-2.5 py-1 bg-[#CCFBF1] text-[#0F766E] text-xs font-medium rounded-full"
              >
                {skill}
              </span>
            ))}
            {card.skills.length > 3 && (
              <span className="px-2.5 py-1 bg-gray-100 text-[#6B7280] text-xs font-medium rounded-full">
                +{card.skills.length - 3}
              </span>
            )}
          </div>

          {/* Rate — pushed to bottom */}
          <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="font-mono font-semibold text-[#0D9488] text-base">
              {card.rate}
            </span>
            <span className="text-xs text-[#6B7280]">
              {audience === 'talent' ? 'Salary' : 'Expected'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}