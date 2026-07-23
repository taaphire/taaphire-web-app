'use client';

import { motion } from 'framer-motion';

interface ProfileLevelBadgeProps {
  level: string;
  size?: 'sm' | 'md' | 'lg';
}

const levelConfig = {
  WAITLIST: {
    label: 'Waitlist',
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    icon: '',
  },
  REGISTERED: {
    label: 'Registered',
    color: 'bg-blue-100 text-blue-700 border-blue-300',
    icon: '📝',
  },
  PROFILE_BASIC: {
    label: 'Profile Created',
    color: 'bg-teal-100 text-teal-700 border-teal-300',
    icon: '✓',
  },
  PROFILE_COMPLETE: {
    label: 'Profile Complete',
    color: 'bg-green-100 text-green-700 border-green-300',
    icon: '✓✓',
  },
  VERIFIED: {
    label: 'Verified',
    color: 'bg-purple-100 text-purple-700 border-purple-300',
    icon: '✓',
  },
  SHORTLISTED: {
    label: 'Shortlisted',
    color: 'bg-orange-100 text-orange-700 border-orange-300',
    icon: '⭐',
  },
  HIRED: {
    label: 'Hired',
    color: 'bg-amber-100 text-amber-700 border-amber-300',
    icon: '🎉',
  },
};

export function ProfileLevelBadge({ level, size = 'md' }: ProfileLevelBadgeProps) {
  const config = levelConfig[level as keyof typeof levelConfig] || levelConfig.WAITLIST;
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-2 rounded-full border ${config.color} ${sizeClasses[size]} font-medium`}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </motion.div>
  );
}