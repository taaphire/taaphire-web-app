'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal';
import { getUserSession } from '@/lib/auth';

export default function BrowseJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [profileId, setProfileId] = useState<string>('');

  useEffect(() => {
    const session = getUserSession();
    if (!session) {
      router.push('/auth/login');
      return;
    }

    // Get profile ID from localStorage or fetch it
    const storedProfileId = localStorage.getItem('taaphire_profile_id');
    if (storedProfileId) {
      setProfileId(storedProfileId);
      fetchAllJobs(storedProfileId);
    }
  }, [router]);

  const fetchAllJobs = async (talentId: string) => {
    try {
      // Note: You might want to update this to use your new unified discover API 
      // or keep it pointing to your existing /api/jobs endpoint
      const res = await fetch(`/api/jobs?talentId=${talentId}`); 
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewJob = (job: any) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      {/* Header */}
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Browse All Jobs</h1>
            <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
              Explore all available opportunities
            </p>
          </div>
          <Link href="/talent/dashboard">
            <Button variant="outline" className="border-gray-300 dark:border-gray-700">
              ← Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {jobs.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-[#6B7280] dark:text-gray-400">No jobs available at the moment.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {jobs.map((job: any) => (
              <div
                key={job.id}
                className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488] transition-all cursor-pointer"
                onClick={() => handleViewJob(job)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-2">
                      {job.title}
                    </h3>
                    <p className="text-[#6B7280] dark:text-gray-400 text-sm mb-3">
                      {job.employer?.companyName || 'Company'} · {job.country || 'Remote'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {job.skills?.slice(0, 5).map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-lg font-bold text-[#0D9488]">
                      {job.currency} {job.salaryMin}–{job.salaryMax}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">
                      {job.employmentType}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Job Preview Modal */}
      <JobPreviewModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        talentId={profileId} 
      />
    </div>
  );
}