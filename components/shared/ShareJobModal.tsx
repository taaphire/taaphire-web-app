'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface ShareJobModalProps {
  job: any;
  isOpen: boolean;
  onClose: () => void;
}

export function ShareJobModal({ job, isOpen, onClose }: ShareJobModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !job) return null;

  // ✅ FIX: Use 'share' in navigator to avoid TypeScript/ESLint warnings
  const canShare = typeof window !== 'undefined' && 'share' in navigator;
  const source = canShare ? 'native_share' : 'clipboard';
  
  const shareLink = `${process.env.NEXT_PUBLIC_APP_URL || 'https://taaphire.com'}/jobs/${job.id}?utm_source=${source}&utm_medium=social&utm_campaign=job_share`;
  
  // ✅ FIX: Changed shareUrl to shareLink
  const shareText = `Check out this ${job.title} role at ${job.employer?.companyName || 'TaapHire'}! Apply now: ${shareLink}`;

  const handleNativeShare = async () => {
    if (canShare) {
      try {
        await navigator.share({
          title: job.title,
          text: shareText,
          url: shareLink,
        });
      } catch (err) {
        console.log('Share canceled or failed', err);
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold">{job.title}</h3>
              <p className="text-white/80 text-sm mt-1">{job.employer?.companyName || 'Confidential Company'}</p>
            </div>
            <button onClick={onClose} className="text-white/70 hover:text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold rounded-full">
              {job.employmentType || 'Contract'}
            </span>
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-semibold rounded-full">
              {job.country || 'Remote'}
            </span>
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-semibold rounded-full">
              {job.currency} {job.salaryMin}–{job.salaryMax}
            </span>
          </div>

          <p className="text-sm text-[#6B7280] dark:text-gray-400 line-clamp-3">
            {job.description || 'An exciting opportunity to join our team and make an impact.'}
          </p>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
            <p className="text-xs font-semibold text-[#111827] dark:text-white">Share this opportunity:</p>
            
            {/* ✅ Native Share Button (Shows on mobile/modern browsers) */}
            {canShare && (
              <Button onClick={handleNativeShare} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share via Device
              </Button>
            )}

            {/* Copy Link Fallback */}
            <div className="flex gap-2">
              <input 
                readOnly 
                value={shareLink} 
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-[#6B7280] dark:text-gray-400"
              />
              <Button onClick={handleCopy} className="bg-gray-800 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 text-white whitespace-nowrap">
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </div>

          <a 
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareLink)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium text-[#111827] dark:text-white"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
            Share on X (Twitter)
          </a>
        </div>
      </div>
    </div>
  );
}