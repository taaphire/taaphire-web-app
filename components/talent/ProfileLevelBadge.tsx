import React from 'react';

interface ProfileLevelBadgeProps {
  level: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ProfileLevelBadge({ level, size = 'md' }: ProfileLevelBadgeProps) {
  const getBadgeStyles = () => {
    switch (level) {
      case 'WAITLIST':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
      case 'REGISTERED':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'PROFILE_BASIC':
      case 'PROFILE_COMPLETE':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'VERIFIED':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'SHORTLISTED':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'HIRED':
        return 'bg-[#0D9488]/10 text-[#0D9488] dark:bg-[#0D9488]/20 dark:text-[#2DD4BF]';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm': return 'px-2.5 py-1 text-xs';
      case 'md': return 'px-3 py-1.5 text-sm';
      case 'lg': return 'px-4 py-2 text-base';
      default: return 'px-3 py-1.5 text-sm';
    }
  };

  const getLabel = () => {
    switch (level) {
      case 'WAITLIST': return 'Waitlist';
      case 'REGISTERED': return 'Registered';
      case 'PROFILE_BASIC': return 'Profile Basic';
      case 'PROFILE_COMPLETE': return 'Profile Complete';
      case 'VERIFIED': return 'Verified';
      case 'SHORTLISTED': return 'Shortlisted';
      case 'HIRED': return 'Hired';
      default: return level;
    }
  };

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full font-medium ${getBadgeStyles()} ${getSizeStyles()}`}>
      {/* Verified Icon appears only when level is VERIFIED */}
      {level === 'VERIFIED' && (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      )}
      {getLabel()}
    </div>
  );
}