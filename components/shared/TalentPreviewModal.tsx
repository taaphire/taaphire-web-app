'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface TalentPreviewModalProps {
  talent: any;
  isOpen: boolean;
  onClose: () => void;
  onMatch?: () => void;
}

export function TalentPreviewModal({ talent, isOpen, onClose, onMatch }: TalentPreviewModalProps) {
  if (!talent) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          
          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto pointer-events-auto border border-gray-200 dark:border-gray-800"
            >
              {/* Header */}
              <div className="sticky top-0 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-6 flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {talent.profilePhoto ? (
                    <img
                      src={talent.profilePhoto}
                      alt={talent.fullName}
                      className="w-20 h-20 rounded-full object-cover border-2 border-[#0D9488]"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold text-2xl">
                      {talent.fullName?.charAt(0) || 'T'}
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2">
                      {talent.fullName}
                    </h2>
                    <div className="flex items-center gap-2">
                      {talent.isVerified && (
                        <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full font-semibold flex items-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Verified
                        </span>
                      )}
                      {talent.isInterested && (
                        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs rounded-full font-semibold">
                          Interested in your job
                        </span>
                      )}
                    </div>
                  </div>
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

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-[#CCFBF1] dark:bg-[#0D9488]/20 rounded-xl p-4 text-center">
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-1">Trust Score</p>
                    <p className="text-2xl font-bold text-[#0F766E] dark:text-[#2DD4BF]">{talent.trustScore}/100</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-center">
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-1">Hourly Rate</p>
                    <p className="text-lg font-bold text-[#111827] dark:text-white">{talent.hourlyRate || 'Negotiable'}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-center">
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-1">Projects</p>
                    <p className="text-2xl font-bold text-[#111827] dark:text-white">{talent.projectsCount}</p>
                  </div>
                </div>

                {/* Bio */}
                {talent.fullBio && (
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-3">About</h3>
                    <p className="text-[#374151] dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {talent.fullBio}
                    </p>
                  </div>
                )}

                {/* Skills */}
                {talent.skills && talent.skills.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {talent.skills.map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium rounded-full border border-[#0D9488]/10"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Availability */}
                {talent.availability && (
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-3">Availability</h3>
                    <p className="text-[#374151] dark:text-gray-300 capitalize">
                      {talent.availability.toLowerCase().replace('_', ' ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="sticky bottom-0 bg-white dark:bg-[#111827] border-t border-gray-200 dark:border-gray-800 p-6 flex gap-3">
                <Button onClick={onClose} variant="outline" className="flex-1 border-gray-300 dark:border-gray-700">
                  Close
                </Button>
                {onMatch && (
                  <Button onClick={onMatch} className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white">
                    {talent.isInterested ? 'Create Match' : 'Review & Match'}
                  </Button>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}