'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';

export default function AdminMatchingPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [matchedTalents, setMatchedTalents] = useState<any[]>([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/admin/matching');
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatchedTalents = async (jobId: string) => {
    try {
      const res = await fetch(`/api/admin/matching/${jobId}/talents`);
      const data = await res.json();
      setMatchedTalents(data.talents || []);
      setSelectedJob(jobs.find(j => j.id === jobId));
    } catch (error) {
      console.error('Failed to fetch talents:', error);
    }
  };

  const handleInvite = async (talentId: string) => {
    if (!selectedJob) return;
    
    const confirmed = window.confirm(`Invite ${matchedTalents.find(t => t.id === talentId)?.fullName} for ${selectedJob.title}?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/matching/${selectedJob.id}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ talentId }),
      });

      if (res.ok) {
        alert('Invitation sent successfully!');
        fetchMatchedTalents(selectedJob.id);
      }
    } catch (error) {
      console.error('Failed to invite talent:', error);
    }
  };

  const handleHire = async (talentId: string) => {
    if (!selectedJob) return;
    
    const startDate = prompt('Contract start date (YYYY-MM-DD):');
    if (!startDate) return;

    const endDate = prompt('Contract end date (YYYY-MM-DD, or leave empty for ongoing):');
    
    const grossSalary = prompt('Monthly gross salary (USD):');
    if (!grossSalary) return;

    try {
      const res = await fetch(`/api/admin/matching/${selectedJob.id}/hire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          talentId, 
          startDate, 
          endDate: endDate || null,
          grossSalary: parseFloat(grossSalary)
        }),
      });

      if (res.ok) {
        alert('Talent hired successfully! Contract created.');
        router.push(`/admin/contracts`);
      }
    } catch (error) {
      console.error('Failed to hire talent:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <span className="text-sm font-medium text-[#6B7280]">Admin Matching Console</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-display font-bold text-[#111827] dark:text-white">Job Matching</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-1">Match verified talent with employer job postings</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Jobs List */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Active Job Postings</h2>
            
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0D9488]"></div>
              </div>
            ) : jobs.length === 0 ? (
              <p className="text-[#6B7280] dark:text-gray-400 text-center py-12">No active jobs</p>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    onClick={() => fetchMatchedTalents(job.id)}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedJob?.id === job.id
                        ? 'border-[#0D9488] bg-[#0D9488]/5'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-[#111827] dark:text-white">{job.title}</h3>
                        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
                          {job.employer?.companyName} • {job.country}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {job.skills.slice(0, 3).map((skill: string) => (
                            <span key={skill} className="px-2 py-0.5 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs rounded-full">
                        {job._count?.applications || 0} applicants
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Matched Talents */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
            {selectedJob ? (
              <>
                <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-2">Matched Talent for: {selectedJob.title}</h2>
                <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-4">Ranked by skills match and trust score</p>

                {matchedTalents.length === 0 ? (
                  <p className="text-[#6B7280] dark:text-gray-400 text-center py-12">No matching talent found</p>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {matchedTalents.map((talent, index) => (
                      <div key={talent.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#0D9488]/10 flex items-center justify-center font-bold text-[#0D9488]">
                              #{index + 1}
                            </div>
                            <div>
                              <h3 className="font-semibold text-[#111827] dark:text-white">{talent.fullName}</h3>
                              <p className="text-sm text-[#6B7280] dark:text-gray-400">{talent.country} • {talent.availability}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1">
                              <svg className="w-4 h-4 text-[#F97316]" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <span className="font-bold text-[#111827] dark:text-white">{talent.trustScore}</span>
                            </div>
                            <p className="text-xs text-[#6B7280] dark:text-gray-400">Trust Score</p>
                          </div>
                        </div>

                        <div className="mb-3">
                          <p className="text-xs text-[#6B7280] dark:text-gray-400 mb-1">Skills Match</p>
                          <div className="flex flex-wrap gap-1">
                            {talent.matchedSkills?.map((skill: string) => (
                              <span key={skill} className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleInvite(talent.id)}
                            disabled={talent.applicationStatus === 'INVITED' || talent.applicationStatus === 'HIRED'}
                            className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                          >
                            {talent.applicationStatus === 'INVITED' ? 'Invited' : 
                             talent.applicationStatus === 'HIRED' ? 'Hired' : 'Invite'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleHire(talent.id)}
                            disabled={talent.applicationStatus !== 'SHORTLISTED' && talent.applicationStatus !== 'INTERVIEW'}
                            className="border-green-200 text-green-600 hover:bg-green-50"
                          >
                            Hire
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[400px]">
                <p className="text-[#6B7280] dark:text-gray-400">Select a job to view matched talent</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}