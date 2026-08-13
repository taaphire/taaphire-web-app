'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

export function InterviewsTab({ profile }: { profile: any }) {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const res = await fetch(`/api/interviews?userId=${profile.id}`);
      const data = await res.json();
      setInterviews(data.interviews || []);
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#111827] dark:text-white">My Interviews</h2>
      
      {interviews.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-[#6B7280] dark:text-gray-400">No interviews scheduled yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {interviews.map((interview) => (
            <div key={interview.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white">{interview.roleBrief.title}</h3>
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
                    {interview.match.employer.companyName}
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{new Date(interview.date).toLocaleDateString()} at {interview.time} ({interview.timezone})</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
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
                  {interview.notes && (
                    <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">Preparation Notes:</p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">{interview.notes}</p>
                    </div>
                  )}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  interview.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700' :
                  interview.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {interview.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}