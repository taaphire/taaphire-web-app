'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SwipeCard } from './swipe-card';

interface SwipeCardStackProps {
  audience: 'talent' | 'hiring';
}

// --- TALENT AUDIENCE: Shows job cards (what talent will swipe on) ---
const talentDeck = [
  {
    id: 'job-1',
    type: 'job' as const,
    image: '/images/best-platform-for-remote-work-africa-talent-1.PNG',
    name: 'Product Designer',
    subtitle: 'Paystack · Lagos · Remote OK',
    location: 'Lagos · Remote',
    experience: '3–5 yrs',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'],
    rate: '₦800k–1.2M/mo',
    verified: true,
    badge: 'Featured',
  },
  {
    id: 'job-2',
    type: 'job' as const,
    image: '/images/hire-remote-work-africa.PNG',
    name: 'Senior React Developer',
    subtitle: 'Flutterwave · Remote · Worldwide',
    location: 'Fully Remote',
    experience: '5+ yrs',
    skills: ['React', 'TypeScript', 'Node.js', 'GraphQL'],
    rate: '$4,500–$6,500/mo',
    verified: true,
    badge: 'Urgent',
  },
  {
    id: 'job-3',
    type: 'job' as const,
    image: '/images/remote-work-talent-1.PNG',
    name: 'Content Strategist',
    subtitle: 'Andela · Accra · Hybrid',
    location: 'Accra · Hybrid',
    experience: '2–4 yrs',
    skills: ['Copywriting', 'SEO', 'Content Strategy', 'Social Media'],
    rate: '$2,500–$3,800/mo',
    verified: true,
    badge: 'New',
  },
  {
    id: 'job-4',
    type: 'job' as const,
    image: '/images/software-engineer-remote-work-africa.PNG',
    name: 'Motion Designer',
    subtitle: 'Jumia · Lagos · On-site',
    location: 'Lagos · On-site',
    experience: '2–4 yrs',
    skills: ['After Effects', 'Premiere Pro', '3D / Blender'],
    rate: '₦500k–800k/mo',
    verified: true,
    badge: 'Hot',
  },
];

// --- HIRING AUDIENCE: Shows talent cards (what companies will swipe on) ---
const hiringDeck = [
  {
    id: 'talent-1',
    type: 'talent' as const,
    image: '/images/best-platform-for-remote-work-africa-talent-1.PNG',
    name: 'Amara O.',
    subtitle: 'Senior UI Designer',
    location: 'Lagos · Remote',
    experience: '4 yrs exp',
    skills: ['Figma', 'Brand Design', 'UX Research', 'Design Systems'],
    rate: '₦400k–600k/mo',
    verified: true,
    badge: 'Available',
  },
  {
    id: 'talent-2',
    type: 'talent' as const,
    image: '/images/talent-2.jpg',
    name: 'Kwame A.',
    subtitle: 'Full Stack Developer',
    location: 'Accra · Remote',
    experience: '5 yrs exp',
    skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
    rate: '$3,500–$5,000/mo',
    verified: true,
    badge: 'Available',
  },
  {
    id: 'talent-3',
    type: 'talent' as const,
    image: '/images/talent-3.jpg',
    name: 'Zara M.',
    subtitle: 'Product Designer',
    location: 'Nairobi · Remote',
    experience: '3 yrs exp',
    skills: ['Product Design', 'Figma', 'Prototyping'],
    rate: '$2,500–$4,000/mo',
    verified: true,
    badge: 'Available',
  },
  {
    id: 'talent-4',
    type: 'talent' as const,
    image: '/images/talent-4.jpg',
    name: 'Tunde K.',
    subtitle: 'Frontend Engineer',
    location: 'Abuja · Remote',
    experience: '4 yrs exp',
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind'],
    rate: '$3,000–$4,500/mo',
    verified: true,
    badge: 'Available',
  },
];

export function SwipeCardStack({ audience }: SwipeCardStackProps) {
  const deck = audience === 'talent' ? talentDeck : hiringDeck;
  const [cards, setCards] = useState(deck);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const [swipeCount, setSwipeCount] = useState(0);

  // Reset deck when audience changes
  useEffect(() => {
    setCards(audience === 'talent' ? talentDeck : hiringDeck);
    setExitDirection(null);
    setSwipeCount(0);
  }, [audience]);

  // Reshuffle when deck is empty
  useEffect(() => {
    if (cards.length === 0) {
      const timer = setTimeout(() => {
        setCards(audience === 'talent' ? talentDeck : hiringDeck);
        setExitDirection(null);
        setSwipeCount(0);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [cards.length, audience]);

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    setExitDirection(direction);
    setSwipeCount(prev => prev + 1);
    setTimeout(() => {
      setCards((prev) => prev.slice(1));
      setExitDirection(null);
    }, 400);
  }, []);

  const handleManualSwipe = (direction: 'left' | 'right') => {
    if (cards.length === 0) return;
    handleSwipe(direction);
  };

  // Show swipe hint only for first 3 swipes
  const showSwipeHint = swipeCount < 3;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Card Stack */}
      <div className="relative w-full max-w-[360px] h-[600px]">
        <AnimatePresence>
          {cards.map((card, index) => {
            // Only render top 3 cards for the slanted stack effect
            if (index > 2) return null;

            const isTop = index === 0;
            const isExiting = isTop && exitDirection !== null;

            return (
              <SwipeCard
                key={card.id}
                card={card}
                index={index}
                isTop={isTop}
                isExiting={isExiting}
                exitDirection={exitDirection}
                onSwipe={handleSwipe}
                audience={audience}
                showSwipeHint={showSwipeHint && isTop}
              />
            );
          })}
        </AnimatePresence>

        {/* Empty state */}
        {cards.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#F3F4F6] dark:bg-[#111827] rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700">
            <div className="text-center px-6">
              <div className="text-5xl mb-3">🎉</div>
              <p className="font-display font-bold text-[#111827] dark:text-white text-lg">
                All caught up!
              </p>
              <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
                New {audience === 'talent' ? 'jobs' : 'talent'} coming soon
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-5">
        <button
          onClick={() => handleManualSwipe('left')}
          disabled={cards.length === 0}
          className="w-14 h-14 rounded-full bg-white dark:bg-[#111827] border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center text-[#EF4444] hover:border-[#EF4444] hover:bg-red-50 dark:hover:bg-red-950/20 transition-all shadow-sm hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Skip"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          onClick={() => {
            /* Super-like — Phase 2 feature */
          }}
          disabled={cards.length === 0}
          className="w-11 h-11 rounded-full bg-white dark:bg-[#111827] border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center text-[#FBBF24] hover:border-[#FBBF24] hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Super like"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.538 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.363-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>

        <button
          onClick={() => handleManualSwipe('right')}
          disabled={cards.length === 0}
          className="w-14 h-14 rounded-full bg-white dark:bg-[#111827] border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center text-[#10B981] hover:border-[#10B981] hover:bg-green-50 dark:hover:bg-green-950/20 transition-all shadow-sm hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Interested"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-[#6B7280] dark:text-gray-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#EF4444]"></span>
          <span>Skip</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FBBF24]"></span>
          <span>Super Like</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
          <span>Interested</span>
        </div>
      </div>
    </div>
  );
}