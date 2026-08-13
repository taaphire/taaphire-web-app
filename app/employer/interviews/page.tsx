'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/Logo';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal';
import { TalentPreviewModal } from '@/components/shared/TalentPreviewModal';

interface Interview {
  id: string;
  date: string;
  time: string;
  timezone: string;
  duration: number;
  type: string;
  meetingLink?: string;
  notes?: string;
  status: string;
  roleBrief: {
    id: string;
    title: string;
  };
  match: {
    talent: {
      id: string;
      fullName: string;
      profilePhoto?: string;
    };
    employer: {
      companyName: string;
    };
  };
}

export default function EmployerInterviewsPage() {
  const router = useRouter();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [employer, setEmployer] = useState<any>(null);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState<any>(null);
  const [isTalentModalOpen, setIsTalentModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState<string | null>(null);
  const [interviewNotes, setInterviewNotes] = useState('');

  useEffect(() => {
    fetchEmployerData();
  }, []);

  const fetchEmployerData = async () => {
    try {
      const res = await fetch('/api/employer/dashboard');
      const data = await res.json();
      setEmployer(data.employer);
      if (data.employer) {
        fetchInterviews(data.employer.id);
      }
    } catch (error) {
      console.error('Failed to fetch employer:', error);
    }
  };

    const fetchInterviews = async (employerId: string) => {
    try {
      console.log('🔄 [Frontend] Fetching interviews for employerId:', employerId);
      
      // ✅ FIX: Added &userType=employer to the URL
      const res = await fetch(`/api/interviews?userId=${employerId}&userType=employer`);
      
      const data = await res.json();
      console.log('📥 [Frontend] Interviews API response:', data);
      
      setInterviews(data.interviews || []);
    } catch (error) {
      console.error('❌ [Frontend] Failed to fetch interviews:', error);
    } finally {
      setLoading(false);
    }
  };
  const updateInterviewStatus = async (interviewId: string, status: string, notes?: string) => {
    try {
      await fetch(`/api/interviews`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: interviewId, 
          status,
          ...(notes && { notes })
        }),
      });
      if (employer) {
        fetchInterviews(employer.id);
      }
    } catch (error) {
      console.error('Failed to update interview:', error);
    }
  };

  const handleHireAndContract = (interview: Interview) => {
    // Redirect to the Contract Builder page, passing interview data for pre-filling
    router.push(
      `/employer/contracts/new?interviewId=${interview.id}&talentId=${interview.match.talent.id}&roleBriefId=${interview.roleBrief.id}`
    );
  };
  const handleViewJob = (job: any) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  const handleViewTalent = (talent: any) => {
    setSelectedTalent(talent);
    setIsTalentModalOpen(true);
  };

  const handleSaveNotes = async (interviewId: string) => {
    await updateInterviewStatus(interviewId, 'SCHEDULED', interviewNotes);
    setEditingInterview(null);
    setInterviewNotes('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      {/* Header */}
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <Link href="/employer/dashboard" className="text-sm text-[#6B7280] hover:text-[#0D9488]">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#111827] dark:text-white mb-2">Interviews</h1>
          <p className="text-[#6B7280] dark:text-gray-400">Manage your upcoming and past interviews with candidates</p>
        </div>

        {interviews.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-2">No interviews scheduled</h3>
            <p className="text-[#6B7280] dark:text-gray-400 mb-6">Schedule an interview from your Matches tab to get started</p>
            <Link href="/employer/dashboard?tab=matches">
              <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                Go to Matches
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {interviews.map((interview) => (
              <motion.div
                key={interview.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {interview.match.talent.profilePhoto ? (
                        <button
                          onClick={() => handleViewTalent(interview.match.talent)}
                          className="flex items-center gap-2 hover:underline"
                        >
                          <img 
                            src={interview.match.talent.profilePhoto} 
                            alt={interview.match.talent.fullName} 
                            className="w-12 h-12 rounded-full object-cover" 
                          />
                          <div className="text-left">
                            <h3 className="font-bold text-[#111827] dark:text-white">{interview.match.talent.fullName}</h3>
                            <p className="text-sm text-[#6B7280] dark:text-gray-400">{interview.match.employer.companyName}</p>
                          </div>
                        </button>
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold text-lg">
                          {interview.match.talent.fullName.charAt(0)}
                        </div>
                      )}
                    </div>

                    {/* Clickable Job Title */}
                    <button
                      onClick={() => handleViewJob(interview.roleBrief)}
                      className="text-lg font-semibold text-[#0D9488] hover:underline flex items-center gap-2 mb-3"
                    >
                      {interview.roleBrief.title}
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </button>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white">
                        <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{new Date(interview.date).toLocaleDateString()} at {interview.time} ({interview.timezone})</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white">
                        <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{interview.duration} minutes</span>
                      </div>
                      {interview.meetingLink && (
                        <div className="flex items-center gap-2 text-sm">
                          <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                          <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] hover:underline">
                            Join Meeting
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Interview Notes Section */}
                    {editingInterview === interview.id ? (
                      <div className="mb-4">
                        <textarea
                          value={interviewNotes}
                          onChange={(e) => setInterviewNotes(e.target.value)}
                          placeholder="Add interview notes..."
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white mb-2"
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => handleSaveNotes(interview.id)}
                            className="bg-[#0D9488] hover:bg-[#0F766E]"
                          >
                            Save Notes
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => {
                              setEditingInterview(null);
                              setInterviewNotes('');
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      interview.notes && (
                        <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-900/50">
                          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">Notes:</p>
                          <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">{interview.notes}</p>
                        </div>
                      )
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      interview.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      interview.status === 'CONFIRMED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      interview.status === 'COMPLETED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {interview.status}
                    </span>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2">
                      {interview.status === 'SCHEDULED' && (
                        <>
                          <Button 
                            size="sm" 
                            onClick={() => {
                              setInterviewNotes(interview.notes || '');
                              setEditingInterview(interview.id);
                            }}
                            variant="outline"
                            className="border-[#0D9488] text-[#0D9488]"
                          >
                            Add Notes
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => updateInterviewStatus(interview.id, 'COMPLETED')}
                            variant="outline"
                            className="border-green-600 text-green-600"
                          >
                            Mark Completed
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => handleHireAndContract(interview)}
                            className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                          >
                            Hire & Contract
                          </Button>
                        </>
                      )}
                      
                      {interview.status === 'COMPLETED' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleHireAndContract(interview)}
                          className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                        >
                          Hire & Create Contract
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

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
    </div>
  );
}