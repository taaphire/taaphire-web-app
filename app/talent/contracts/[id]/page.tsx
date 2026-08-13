'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal';

export default function TalentContractWorkspace() {
  const params = useParams();
  const router = useRouter();
  const contractId = params.id as string;

  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [activityText, setActivityText] = useState('');
  const [selectedDeliverable, setSelectedDeliverable] = useState<any>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  useEffect(() => {
    fetchContract();
  }, [contractId]);

  const fetchContract = async () => {
    try {
      setLoading(true);
      // ✅ FIXED: Use the unified /api/contracts endpoint
      const res = await fetch(`/api/contracts?contractId=${contractId}`);
      if (!res.ok) throw new Error('Unable to load contract');
      const data = await res.json();
      setContract(data.contract);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getProgress = () => {
    const deliverables = contract?.deliverables || [];
    if (!deliverables.length) return 0;
    const approved = deliverables.filter((d: any) => d.status === 'APPROVED').length;
    return Math.round((approved / deliverables.length) * 100);
  };

  const logActivity = async () => {
    if (!activityText.trim()) return;
    try {
      setSaving(true);
      const talentId = localStorage.getItem('taaphire_profile_id') || 'unknown';
      const talentName = localStorage.getItem('taaphire_user_name') || 'Talent';

      // ✅ FIXED: Use unified PATCH endpoint
      const res = await fetch('/api/contracts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          userId: talentId,
          userName: talentName,
          userRole: 'TALENT',
          description: activityText,
        }),
      });

      if (!res.ok) throw new Error('Failed to histortivity');
      setActivityText('');
      await fetchContract();
    } catch (error) {
      console.error(error);
      alert('Unable to histor\tivity.');
    } finally {
      setSaving(false);
    }
  };

  const submitDeliverable = async () => {
    if (!selectedDeliverable) return;
    try {
      setSaving(true);
      const talentId = localStorage.getItem('taaphire_profile_id') || 'unknown';
      const talentName = localStorage.getItem('taaphire_user_name') || 'Talent';

      // ✅ FIXED: Use unified PATCH endpoint for deliverable submission
      const res = await fetch('/api/contracts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          deliverableId: selectedDeliverable.id,
          deliverableStatus: 'SUBMITTED',
          userId: talentId,
          userName: talentName,
          userRole: 'TALENT',
          submissionNotes,
          submissionUrl,
          description: 'Deliverable submitted for approval',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit deliverable');

      alert('Deliverable submitted for employer approval.');
      setSelectedDeliverable(null);
      setSubmissionNotes('');
      setSubmissionUrl('');
      await fetchContract();
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Unable to submit deliverable.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]" />
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Contract not found.</p>
          <Button onClick={() => router.push('/talent/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  const progress = getProgress();
  const deliverables = contract.deliverables || [];
  const approved = deliverables.filter((d: any) => d.status === 'APPROVED').length;
  const submitted = deliverables.filter((d: any) => d.status === 'SUBMITTED' || d.status === 'UNDER_REVIEW').length;
  const changesRequested = deliverables.filter((d: any) => d.status === 'CHANGES_REQUESTED').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      {/* HEADER */}
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <button onClick={() => router.push('/talent/dashboard')} className="text-sm text-[#0D9488] hover:underline mb-2">
                ← Back to Contracts
              </button>
              <button 
                onClick={() => setIsJobModalOpen(true)}
                className="text-2xl font-bold text-gray-900 dark:text-white hover:text-[#0D9488] hover:underline flex items-center gap-2"
              >
                {contract.title || contract.roleBrief?.title}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </button>

              {/* <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{contract.title || contract.roleBrief?.title}</h1> */}
              <p className="text-sm text-gray-500 mt-1">{contract.employer?.companyName}</p>
            </div>
            <span className="px-4 py-2 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-sm font-bold">
              {contract.status}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* CONTRACT SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Progress</p>
            <p className="text-3xl font-bold text-[#0D9488] mt-1">{progress}%</p>
          </div>
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Approved</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{approved}</p>
          </div>
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Awaiting Review</p>
            <p className="text-3xl font-bold text-yellow-600 mt-1">{submitted}</p>
          </div>
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Changes Requested</p>
            <p className="text-3xl font-bold text-red-600 mt-1">{changesRequested}</p>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 mb-8">
          <div className="flex justify-between mb-2">
            <span className="font-semibold text-gray-900 dark:text-white">Contract Progress</span>
            <span className="text-[#0D9488] font-bold">{progress}%</span>
          </div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full">
            <div className="h-3 bg-[#0D9488] rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
          <div className="flex min-w-max">
            {[['overview', 'Overview'], ['deliverables', 'Deliverables'], ['activities', 'Activities']].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`px-5 py-4 border-b-2 text-sm font-semibold ${
                  activeSection === id ? 'border-[#0D9488] text-[#0D9488]' : 'border-transparent text-gray-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Contract Overview</h2>
              <div className="space-y-5">
                {contract.scopeOfWork && (
                  <div>
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Scope of Work</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{contract.scopeOfWork}</p>
                  </div>
                )}
                {contract.responsibilities && (
                  <div>
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Responsibilities</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{contract.responsibilities}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Contract Details</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500">Contract Number</p>
                  <p className="font-semibold mt-1 text-gray-900 dark:text-white">{contract.contractNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Type</p>
                  <p className="font-semibold mt-1 text-gray-900 dark:text-white">{contract.contractType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Start Date</p>
                  <p className="font-semibold mt-1 text-gray-900 dark:text-white">{new Date(contract.startDate).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DELIVERABLES */}
        {activeSection === 'deliverables' && (
          <div className="space-y-4">
            {deliverables.map((deliverable: any) => (
              <div key={deliverable.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">{deliverable.title}</h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                        {deliverable.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">{deliverable.description}</p>
                    <p className="text-xs text-gray-500 mt-3">Due: {new Date(deliverable.dueDate).toLocaleDateString()}</p>
                    {deliverable.employerFeedback && (
                      <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 rounded-xl">
                        <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">Employer Feedback</p>
                        <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">{deliverable.employerFeedback}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {(deliverable.status === 'NOT_STARTED' || deliverable.status === 'IN_PROGRESS' || deliverable.status === 'CHANGES_REQUESTED') && (
                      <Button
                        onClick={() => {
                          setSelectedDeliverable(deliverable);
                          setSubmissionNotes('');
                          setSubmissionUrl('');
                        }}
                        className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                      >
                        Submit for Approval
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {deliverables.length === 0 && (
              <div className="text-center py-16 bg-white dark:bg-[#111827] rounded-2xl border border-dashed">
                <p className="text-gray-500">No deliverables have been added to this contract yet.</p>
              </div>
            )}
          </div>
        )}

        {/* ACTIVITIES */}
        {activeSection === 'activities' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 h-fit">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Log Work Activity</h2>
              <textarea
                value={activityText}
                onChange={(e) => setActivityText(e.target.value)}
                rows={6}
                placeholder="Describe what you worked on..."
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 text-sm"
              />
              <Button onClick={logActivity} disabled={saving || !activityText.trim()} className="w-full mt-3 bg-[#0D9488] hover:bg-[#0F766E] text-white">
                {saving ? 'Saving...' : 'histor\tivity'}
              </Button>
            </div>
            <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">Activity History</h2>
              <div className="space-y-5">
                {contract.activities?.map((activity: any) => (
                  <div key={activity.id} className="flex gap-4">
                    <div className="w-2 h-2 rounded-full bg-[#0D9488] mt-2 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{new Date(activity.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {!contract.activities?.length && <p className="text-gray-500">No activities logged yet.</p>}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SUBMISSION MODAL */}
      {selectedDeliverable && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-xl w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Submit Deliverable</h2>
            <p className="text-sm text-gray-500 mt-1">{selectedDeliverable.title}</p>
            <div className="space-y-4 mt-6">
              <div>
                <label className="text-sm font-semibold">Submission Notes</label>
                <textarea
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  rows={5}
                  placeholder="Explain what you completed..."
                  className="w-full mt-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3"
                />
              </div>
              <div>
                <label className="text-sm font-semibold">Deliverable URL</label>
                <input
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full mt-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setSelectedDeliverable(null)}>Cancel</Button>
              <Button onClick={submitDeliverable} disabled={saving} className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                {saving ? 'Submitting...' : 'Submit for Approval'}
              </Button>
            </div>
          </div>
        </div>
      )}
      <JobPreviewModal job={contract.roleBrief} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />
    </div>
  );
}