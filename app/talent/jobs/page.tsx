'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { getUserSession } from '@/lib/auth';

export default function TalentJobsPage() {
  const router = useRouter();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      const session = getUserSession();
      if (!session) {
        router.push('/auth/login');
        return;
      }

      const res = await fetch(`/api/talent/jobs?email=${session.email}`);
      const data = await res.json();
      setInvitations(data.invitations || []);
    } catch (error) {
      console.error('Failed to fetch invitations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (applicationId: string) => {
    try {
      const res = await fetch(`/api/talent/jobs/${applicationId}/accept`, {
        method: 'POST',
      });

      if (res.ok) {
        alert('Job accepted! Check your dashboard for next steps.');
        fetchInvitations();
      }
    } catch (error) {
      console.error('Failed to accept job:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <Link href="/talent/dashboard" className="text-sm text-[#6B7280] hover:text-[#0D9488]">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">Job Invitations</h1>
        <p className="text-[#6B7280] dark:text-gray-400 mb-8">Review and respond to job invitations from employers</p>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : invitations.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-[#6B7280] dark:text-gray-400">No job invitations yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white">{invitation.roleBrief?.title}</h3>
                    <p className="text-[#6B7280] dark:text-gray-400">{invitation.employer?.companyName} • {invitation.roleBrief?.country}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    invitation.status === 'INVITED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    invitation.status === 'APPLIED' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  }`}>
                    {invitation.status}
                  </span>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-2">Job Description</p>
                  <p className="text-[#111827] dark:text-white text-sm">{invitation.roleBrief?.description}</p>
                </div>

                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">Salary Range</p>
                    <p className="font-semibold text-[#111827] dark:text-white">
                      ${invitation.roleBrief?.salaryMin.toLocaleString()} - ${invitation.roleBrief?.salaryMax.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">Employment Type</p>
                    <p className="font-semibold text-[#111827] dark:text-white">{invitation.roleBrief?.employmentType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">Invited</p>
                    <p className="font-semibold text-[#111827] dark:text-white">
                      {new Date(invitation.invitedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {invitation.status === 'INVITED' && (
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleAccept(invitation.id)}
                      className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                    >
                      Accept Invitation
                    </Button>
                    <Button variant="outline" className="border-gray-300 dark:border-gray-700">
                      Decline
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}