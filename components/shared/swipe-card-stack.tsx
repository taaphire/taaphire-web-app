'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JobPreviewModal } from './JobPreviewModal';
import { TalentPreviewModal } from './TalentPreviewModal';

interface SwipeCardStackProps {
  audience: 'talent' | 'hiring';
  profile?: any;
  employer?: any;
}

const talentDeck = [
  {
    id: 'job-1',
    type: 'job' as const,
    name: 'Product Designer',
    subtitle: 'Paystack · Lagos · Remote OK',
    location: 'Lagos · Remote',
    experience: '3–5 yrs',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'],
    rate: '₦800k–1.2M/mo',
    verified: true,
    badge: 'Featured',
  },
];

const hiringDeck = [
  {
    id: 'talent-1',
    type: 'talent' as const,
    image: '/images/talent-1.jpg',
    name: 'Amara Johnson',
    subtitle: 'Senior Product Designer',
    location: 'Lagos, Nigeria',
    experience: '5 yrs',
    skills: ['Figma', 'UI/UX', 'Design Systems'],
    rate: '$50–75/hr',
    verified: true,
    badge: 'Top Talent',
  },
];

export function SwipeCardStack({ audience, profile, employer }: SwipeCardStackProps) {
  const [cards, setCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const [showStamp, setShowStamp] = useState<'MATCH' | 'SKIP' | null>(null);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [selectedTalent, setSelectedTalent] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isTalentModalOpen, setIsTalentModalOpen] = useState(false);

  useEffect(() => {
    fetchCards();
  }, [audience, profile?.id, employer?.id]);

  const fetchCards = async () => {
    if (audience === 'talent' && profile?.id) {
      try {
        const res = await fetch(`/api/talent/available-jobs?talentId=${profile.id}`);
        const data = await res.json();
        setCards(data.jobs || []);
      } catch (error) {
        console.error('Failed to fetch available jobs:', error);
        setCards([]);
      }
    } else if (audience === 'hiring' && employer?.id) {
      // For employer, we need roleBriefId - you can pass this as prop or fetch active roles
      const roleBriefId = employer?.activeRoleBriefId; // You'll need to set this
      if (roleBriefId) {
        try {
          const res = await fetch(`/api/employer/available-talents?employerId=${employer.id}&roleBriefId=${roleBriefId}`);
          const data = await res.json();
          setCards(data.talents || []);
        } catch (error) {
          console.error('Failed to fetch available talents:', error);
          setCards([]);
        }
      }
    }
  };

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    if (exitDirection || cards.length === 0) return;
    
    setExitDirection(direction);
    setShowStamp(direction === 'right' ? 'MATCH' : 'SKIP');

    // Call API to record swipe
    if (audience === 'talent' && profile?.id) {
      const card = cards[0];
      fetch('/api/talent/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          talentId: profile.id,
          roleBriefId: card.id,
          action: direction === 'right' ? 'RIGHT' : 'LEFT',
        }),
      }).catch(console.error);
    } else if (audience === 'hiring' && employer?.id) {
      const card = cards[0];
      fetch('/api/employer/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employerId: employer.id,
          talentId: card.id,
          roleBriefId: card.roleBriefId,
          action: direction === 'right' ? 'RIGHT' : 'LEFT',
        }),
      }).catch(console.error);
    }

    setTimeout(() => {
      setShowStamp(null);
      setCards((prev) => prev.slice(1));
      setExitDirection(null);
    }, 400);
  }, [cards, exitDirection, audience, profile, employer]);

  const handleViewDetails = (card: any) => {
    if (audience === 'talent') {
      setSelectedJob(card);
      setIsJobModalOpen(true);
    } else {
      setSelectedTalent(card);
      setIsTalentModalOpen(true);
    }
  };

  const handleManualSwipe = (direction: 'left' | 'right') => {
    if (cards.length === 0) return;
    handleSwipe(direction);
  };

  const showSwipeHint = currentIndex < 3;

  return (
    <>
      <div className="relative w-full max-w-md mx-auto h-[600px]">
        {cards.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎯</div>
            <p className="text-[#6B7280] dark:text-gray-400">
              No more {audience === 'talent' ? 'jobs' : 'talent'} available
            </p>
          </div>
        ) : (
          <div className="relative w-full h-full">
            <AnimatePresence>
              {cards.slice(0, 3).map((card, index) => {
                const isTop = index === 0;
                const offset = index * 8; // Tilt offset in pixels
                const rotation = index * 3; // Rotation in degrees

                return (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 20, rotate: 0 }}
                    animate={{
                      opacity: 1,
                      y: offset,
                      rotate: rotation,
                      scale: 1 - index * 0.05,
                    }}
                    exit={{
                      opacity: 0,
                      x: exitDirection === 'right' ? 500 : -500,
                      rotate: exitDirection === 'right' ? 30 : -30,
                      transition: { duration: 0.3 },
                    }}
                    transition={{ duration: 0.3 }}
                    className={`absolute inset-0 ${isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`}
                    style={{
                      zIndex: cards.length - index,
                    }}
                  >
                    <div
                      className={`w-full h-full bg-white dark:bg-[#111827] rounded-3xl shadow-2xl border-2 overflow-hidden ${
                        isTop
                          ? 'border-gray-200 dark:border-gray-800'
                          : 'border-gray-100 dark:border-gray-900'
                      }`}
                      onClick={() => isTop && handleViewDetails(card)}
                    >
                      {/* Card Header */}
                      <div className="h-48 bg-gradient-to-br from-[#0D9488] to-[#0F766E] relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-8xl text-white/20 font-bold">
                            {card.type === 'job' ? '💼' : '👤'}
                          </span>
                        </div>
                        {card.badge && (
                          <div className="absolute top-4 right-4 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs font-semibold">
                            {card.badge}
                          </div>
                        )}
                        {card.verified && (
                          <div className="absolute top-4 left-4 flex items-center gap-1 px-3 py-1 bg-green-500/20 backdrop-blur-sm rounded-full text-green-100 text-xs font-semibold">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Verified
                          </div>
                        )}
                      </div>

                      {/* Card Content */}
                      <div className="p-6">
                        <h3 className="text-2xl font-bold text-[#111827] dark:text-white mb-2">
                          {card.name || card.title || card.fullName}
                        </h3>
                        <p className="text-[#6B7280] dark:text-gray-400 mb-4">
                          {card.subtitle || card.description}
                        </p>

                        {/* Skills */}
                        {card.skills && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {card.skills.slice(0, 4).map((skill: string, i: number) => (
                              <span
                                key={i}
                                className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-medium rounded-full"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Rate/Budget */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-800">
                          <span className="text-lg font-bold text-[#0D9488]">
                            {card.rate || card.budget || card.hourlyRate}
                          </span>
                          {isTop && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDetails(card);
                              }}
                              className="text-sm text-[#0D9488] hover:underline font-medium"
                            >
                              View Details →
                            </button>
                          )}
                        </div>

                        {/* Swipe Hint */}
                        {isTop && showSwipeHint && (
                          <div className="mt-4 text-center text-xs text-gray-400">
                            Tap card to view details • Swipe to match
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Stamp Overlay */}
            <AnimatePresence>
              {showStamp && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
                  animate={{ opacity: 1, scale: 1.2, rotate: -15 }}
                  exit={{ opacity: 0, scale: 2 }}
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 border-4 ${
                    showStamp === 'MATCH'
                      ? 'border-green-500 text-green-500'
                      : 'border-red-500 text-red-500'
                  } text-5xl font-bold px-6 py-3 rounded-2xl transform -rotate-12 pointer-events-none`}
                >
                  {showStamp}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex items-center justify-center gap-6 mt-8">
          <button
            onClick={() => handleManualSwipe('left')}
            disabled={cards.length === 0}
            className="w-14 h-14 rounded-full bg-white dark:bg-[#111827] border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center text-[#EF4444] hover:border-[#EF4444] hover:bg-red-50 dark:hover:bg-red-950/20 transition-all shadow-sm hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Skip"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <button
            onClick={() => handleManualSwipe('right')}
            disabled={cards.length === 0}
            className="w-16 h-16 rounded-full bg-[#0D9488] flex items-center justify-center text-white hover:bg-[#0F766E] transition-all shadow-lg hover:shadow-xl disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Match"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Modals */}
      <JobPreviewModal
        job={selectedJob}
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
      />
      <TalentPreviewModal
        talent={selectedTalent}
        isOpen={isTalentModalOpen}
        onClose={() => setIsTalentModalOpen(false)}
      />
    </>
  );
}