'use client';

import { motion } from 'framer-motion';
import { useGesture } from '@use-gesture/react';
import { useRef, useState } from 'react';

interface SwipeCardProps {
  card: any;
  onSwipe: (direction: 'left' | 'right' | 'up' | 'down') => void;
  onViewDetails: () => void;
  type: 'job';
}

export function SwipeCard({
  card,
  onSwipe,
  onViewDetails,
}: SwipeCardProps) {
  const [isDragging, setIsDragging] = useState(false);

  /**
   * We attach @use-gesture/react to a normal div rather than
   * spreading its handlers directly onto motion.div.
   *
   * This prevents the `onDrag` type collision between
   * @use-gesture/react and Framer Motion.
   */
  const bind = useGesture({
    onDrag: ({
      down,
      movement: [mx, my],
      velocity: [vx, vy],
    }) => {
      setIsDragging(down);

      if (!down) {
        // Determine dominant axis of the swipe
        const isHorizontal = Math.abs(mx) > Math.abs(my);

        const speed = isHorizontal
          ? Math.abs(vx)
          : Math.abs(vy);

        const displacement = isHorizontal
          ? Math.abs(mx)
          : Math.abs(my);

        // Trigger swipe if velocity OR displacement is sufficient
        const trigger =
          speed > 0.5 ||
          displacement > 100;

        let direction:
          | 'left'
          | 'right'
          | 'up'
          | 'down'
          | null = null;

        if (trigger) {
          if (isHorizontal) {
            direction =
              mx > 0 || vx > 0
                ? 'right'
                : 'left';
          } else {
            direction =
              my > 0 || vy > 0
                ? 'down'
                : 'up';
          }
        }

        if (direction) {
          onSwipe(direction);
        }
      }
    },
  });

  const isAiSourced =
    card.sourceType === 'AI_SOURCED';

  const matchScore =
    card.matchScore || 0;

  const getMatchColor = (score: number) => {
    if (score >= 90) {
      return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
    }

    if (score >= 80) {
      return 'text-teal-600 bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400';
    }

    if (score >= 70) {
      return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
    }

    return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
  };

  return (
    <div
      {...bind()}
      className="absolute inset-0"
      style={{
        touchAction: 'none',
      }}
    >
      <motion.div
        animate={
          isDragging
            ? { scale: 1.05 }
            : { scale: 1 }
        }
        className="absolute inset-0 bg-white dark:bg-[#111827] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-6 flex flex-col cursor-grab active:cursor-grabbing"
      >
        {/* Header: Source Badge & Match Score */}
        <div className="flex items-center justify-between mb-4">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isAiSourced
                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800'
                : 'bg-[#0D9488]/10 text-[#0D9488] border border-[#0D9488]/20'
            }`}
          >
            {isAiSourced
              ? '✨ AI Sourced'
              : '🏢 TaapHire'}
          </span>

          {matchScore > 0 && (
            <span
              className={`px-3 py-1 rounded-full text-sm font-bold ${getMatchColor(
                matchScore
              )}`}
            >
              {matchScore}% Match
            </span>
          )}
        </div>

        {/* Job Title & Company */}
        <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-1 line-clamp-2">
          {card.title}
        </h3>

        <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-4">
          {card.companyName} • {card.location || 'Remote'}
        </p>

        {/* Job Meta */}
        <div className="flex flex-wrap gap-2 mb-4">
          {card.employmentType && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-md">
              {card.employmentType.replace('_', ' ')}
            </span>
          )}

          {card.experienceLevel && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-md">
              {card.experienceLevel}
            </span>
          )}

          {card.currency && card.salaryMin && (
            <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-md font-medium">
              {card.currency}{' '}
              {card.salaryMin.toLocaleString()} -{' '}
              {card.salaryMax?.toLocaleString()}
            </span>
          )}
        </div>

        {/* Skills */}
        <div className="mb-4 flex-1">
          <p className="text-xs font-semibold text-[#6B7280] dark:text-gray-400 uppercase tracking-wider mb-2">
            Required Skills
          </p>

          <div className="flex flex-wrap gap-2">
            {card.skills
              ?.slice(0, 5)
              .map((skill: string, i: number) => {
                const isMatched =
                  card.matchedSkills?.includes(skill);

                const isRelated =
                  card.relatedSkills?.includes(skill);

                return (
                  <span
                    key={i}
                    className={`px-2 py-1 text-xs rounded-md border ${
                      isMatched
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                        : isRelated
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                        : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {isMatched
                      ? '✓ '
                      : isRelated
                      ? '≈ '
                      : ''}
                    {skill}
                  </span>
                );
              })}

            {card.skills?.length > 5 && (
              <span className="px-2 py-1 text-xs text-gray-500">
                +{card.skills.length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Match Explanation */}
        {card.matchExplanation && (
          <div className="mb-4 p-3 bg-[#0D9488]/5 dark:bg-[#0D9488]/10 rounded-lg border border-[#0D9488]/20">
            <p className="text-xs text-[#0F766E] dark:text-[#2DD4BF] italic">
              "{card.matchExplanation}"
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={onViewDetails}
            className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-[#111827] dark:text-white rounded-xl font-semibold text-sm transition-colors"
          >
            View Details
          </button>

          <button
            type="button"
            onClick={() => onSwipe('left')}
            className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
            aria-label="Pass"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onSwipe('right')}
            className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
            aria-label="Like"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </button>
        </div>
      </motion.div>
    </div>
  );
}