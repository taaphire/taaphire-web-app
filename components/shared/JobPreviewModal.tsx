'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface JobPreviewModalProps {
  job: any;
  isOpen: boolean;
  onClose: () => void;
  talentId?: string;
}

export function JobPreviewModal({ job, isOpen, onClose, talentId }: JobPreviewModalProps) {
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      return () => window.removeEventListener('keydown', handleEsc);
    }
  }, [isOpen, onClose]);

  // Reset AI state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setAiQuestion('');
      setAiAnswer('');
      setAiLoading(false);
    }
  }, [isOpen]);

  if (!isOpen || !job) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 dark:bg-green-900/20';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
    return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Strong';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Weak';
  };

  const handleAskAI = async () => {
    if (!aiQuestion.trim() || !talentId) return;
    setAiLoading(true);
    setAiAnswer('');
    
    try {
      const res = await fetch(`/api/talent/discover/${job.id}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: aiQuestion,
          talentId: talentId 
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get response');
      }
      
      const data = await res.json();
      setAiAnswer(data.response);
    } catch (error: any) {
      setAiAnswer(`Error: ${error.message}. Please try again.`);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800"
        >
          {/* Header - Sticky */}
          <div className="sticky top-0 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-6 flex items-start justify-between z-10">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {job.sourceType === 'AI_SOURCED' && (
                  <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs font-semibold rounded-full">
                    ✨ AI SOURCED
                  </span>
                )}
                {job.isVerified && (
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                    ✓ Verified
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold text-[#111827] dark:text-white">{job.title}</h2>
              <p className="text-[#6B7280] dark:text-gray-400 mt-1">{job.companyName}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Overall Match Score */}
            {job.matchScore && (
              <div className="bg-gradient-to-r from-[#0D9488]/10 to-[#0D9488]/5 dark:from-[#0D9488]/20 dark:to-[#0D9488]/10 rounded-xl p-6 border border-[#0D9488]/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-1">Your Match Score</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">
                      Based on your skills, experience, and preferences
                    </p>
                  </div>
                  <div className="text-center">
                    <div className={`text-4xl font-bold ${getScoreColor(job.matchScore).split(' ')[0]}`}>
                      {job.matchScore}%
                    </div>
                    <div className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">
                      {getScoreLabel(job.matchScore)} Match
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Match Breakdown */}
            {job.matchBreakdown && (
              <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-4">Match Breakdown</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`rounded-lg p-4 ${getScoreColor(job.matchBreakdown.skills)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Skills</span>
                      <span className="text-2xl font-bold">{job.matchBreakdown.skills}%</span>
                    </div>
                    <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2">
                      <div className="bg-current h-2 rounded-full transition-all" style={{ width: `${job.matchBreakdown.skills}%` }} />
                    </div>
                    <p className="text-xs mt-2 opacity-80">
                      {job.matchedSkills?.length > 0 ? `${job.matchedSkills.length} matching skills found` : 'No matching skills found'}
                    </p>
                  </div>

                  <div className={`rounded-lg p-4 ${getScoreColor(job.matchBreakdown.experience)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Experience</span>
                      <span className="text-2xl font-bold">{job.matchBreakdown.experience}%</span>
                    </div>
                    <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2">
                      <div className="bg-current h-2 rounded-full transition-all" style={{ width: `${job.matchBreakdown.experience}%` }} />
                    </div>
                    <p className="text-xs mt-2 opacity-80">{job.experienceLevel || 'Not specified'}</p>
                  </div>

                  <div className={`rounded-lg p-4 ${getScoreColor(job.matchBreakdown.location)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Location</span>
                      <span className="text-2xl font-bold">{job.matchBreakdown.location}%</span>
                    </div>
                    <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2">
                      <div className="bg-current h-2 rounded-full transition-all" style={{ width: `${job.matchBreakdown.location}%` }} />
                    </div>
                    <p className="text-xs mt-2 opacity-80">
                      {job.remoteType === 'Remote' ? 'Remote position' : job.location || 'Not specified'}
                    </p>
                  </div>

                  <div className={`rounded-lg p-4 ${getScoreColor(job.matchBreakdown.roleType)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Role Type</span>
                      <span className="text-2xl font-bold">{job.matchBreakdown.roleType}%</span>
                    </div>
                    <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2">
                      <div className="bg-current h-2 rounded-full transition-all" style={{ width: `${job.matchBreakdown.roleType}%` }} />
                    </div>
                    <p className="text-xs mt-2 opacity-80">
                      {job.employmentType?.replace('_', ' ') || 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Job Details */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-3">Job Overview</h3>
                <div 
                  className="prose dark:prose-invert max-w-none text-[#374151] dark:text-gray-300"
                  dangerouslySetInnerHTML={{ __html: job.description || 'No description available' }}
                />
              </div>

              {/* Skills */}
              {job.skills && job.skills.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-3">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill: string, index: number) => {
                      const isMatched = job.matchedSkills?.includes(skill);
                      return (
                        <span
                          key={index}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
                            isMatched
                              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                              : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                          }`}
                        >
                          {isMatched && '✓ '}{skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Job Meta */}
              <div className="grid grid-cols-2 gap-4">
                {job.salaryMin && job.salaryMax && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-1">Salary</p>
                    <p className="font-semibold text-[#111827] dark:text-white">
                      {job.currency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}
                    </p>
                  </div>
                )}
                {job.postedAt && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-1">Posted</p>
                    <p className="font-semibold text-[#111827] dark:text-white">
                      {new Date(job.postedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>

              {/* Application Info */}
              {job.applicationUrl && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-400 mb-2">How to Apply</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-300 mb-3">
                    This is an external opportunity. Click the button below to apply on the original website.
                  </p>
                  <a
                    href={job.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Apply on Company Website
                  </a>
                </div>
              )}

              {/* Ask AI About This Job */}
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
                <h4 className="font-semibold text-purple-900 dark:text-purple-400 mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Ask AI About This Job
                </h4>
                <div className="flex gap-2">
                  <input 
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                    placeholder="e.g., Can I apply from Kenya? Do I need a portfolio?"
                    className="flex-1 p-2 rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#111827] text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    disabled={aiLoading}
                  />
                  <button 
                    onClick={handleAskAI} 
                    disabled={aiLoading || !aiQuestion.trim() || !talentId}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {aiLoading ? 'Thinking...' : 'Ask'}
                  </button>
                </div>
                {aiAnswer && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 text-sm text-purple-800 dark:text-purple-300 bg-white dark:bg-[#111827] p-4 rounded-lg border border-purple-100 dark:border-purple-800 whitespace-pre-line"
                  >
                    {aiAnswer}
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Action Buttons at Bottom */}
          <div className="sticky bottom-0 bg-white dark:bg-[#111827] border-t border-gray-200 dark:border-gray-800 p-4 flex gap-3 z-10">
            {job.applicationUrl && (
              <a
                href={job.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Apply on Company Website
              </a>
            )}
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-[#111827] dark:text-white rounded-lg font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}