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
  const [claiming, setClaiming] = useState(false);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [payouts, setPayouts] = useState<any[]>([]);

  useEffect(() => {
    fetchContract();
  }, [contractId]);

  const fetchContract = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/contracts?contractId=${contractId}`);
      if (!res.ok) throw new Error('Unable to load contract');
      const data = await res.json();
      setContract(data.contract);
      
      // ✅ Fetch payouts for this specific contract
      const payoutsRes = await fetch(`/api/payouts?contractId=${contractId}`);
      if (payoutsRes.ok) {
        const payoutsData = await payoutsRes.json();
        setPayouts(payoutsData.payouts || []);
      }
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

 // In app/talent/contracts/[id]/page.tsx

// ✅ Calculate eligible payout correctly
const approvedDeliverables = (contract?.deliverables || []).filter((d: any) => d.status === 'APPROVED');
const pendingDeliverables = approvedDeliverables.filter((d: any) => !d.paymentStatus || d.paymentStatus === 'PENDING');
const paidDeliverables = approvedDeliverables.filter((d: any) => d.paymentStatus === 'PROCESSING' || d.paymentStatus === 'COMPLETED');

// Check if deliverables have explicit payment amounts
const hasExplicitAmounts = approvedDeliverables.some((d: any) => d.paymentAmount > 0);

let eligibleForPayout = 0;
let alreadyPaidAmount = 0;

if (hasExplicitAmounts) {
  eligibleForPayout = pendingDeliverables.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0);
  alreadyPaidAmount = paidDeliverables.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0);
} else {
  // Fallback to contract totalValue
  if (paidDeliverables.length > 0) {
    alreadyPaidAmount = contract?.totalValue || 0;
    eligibleForPayout = 0;
  } else if (pendingDeliverables.length > 0) {
    eligibleForPayout = contract?.totalValue || 0;
    alreadyPaidAmount = 0;
  }
}

const approvedDeliverablesCount = pendingDeliverables.length;

  const logActivity = async () => {
    if (!activityText.trim()) return;
    try {
      setSaving(true);
      const talentId = localStorage.getItem('taaphire_profile_id') || 'unknown';
      const talentName = localStorage.getItem('taaphire_user_name') || 'Talent';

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

      if (!res.ok) throw new Error('Failed to log activity');
      setActivityText('');
      await fetchContract();
    } catch (error) {
      console.error(error);
      alert('Unable to log activity.');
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

  const handleClaimPayment = async () => {
    if (!confirm(`Are you sure you want to claim payment of ${contract.currency} ${eligibleForPayout} for ${approvedDeliverablesCount} approved deliverable(s)?`)) return;
    
    setClaiming(true);
    try {
      const talentId = localStorage.getItem('taaphire_profile_id') || 'unknown';
      const res = await fetch('/api/payouts/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId, talentId }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.needsAccount) {
          alert('Please add a payment account in your profile settings before claiming.');
          router.push('/talent/profile'); 
        } else {
          throw new Error(data.error || 'Failed to claim payment');
        }
      } else {
        alert('Payment claim initiated successfully! You will be notified once it is processed.');
        await fetchContract();
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Unable to claim payment.');
    } finally {
      setClaiming(false);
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
              <p className="text-sm text-gray-500 mt-1">{contract.employer?.companyName}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1.5 text-xs font-bold rounded-full ${
                contract.fundingStatus === 'FUNDED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                contract.fundingStatus === 'FUNDING_PENDING' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {contract.fundingStatus?.replace('_', ' ') || 'UNFUNDED'}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-sm font-bold">
                {contract.status}
              </span>
            </div>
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

        {/* NAVIGATION */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
          <div className="flex min-w-max">
            {[['overview', 'Overview'], ['deliverables', 'Deliverables'], ['payments', 'Payments'], ['activities', 'Activities']].map(([id, label]) => (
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
                <div>
                  <p className="text-xs text-gray-500">Total Value</p>
                  <p className="font-semibold mt-1 text-gray-900 dark:text-white">
                    {contract.currency} {contract.totalValue?.toLocaleString() || '0.00'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ✅ PAYMENTS TAB */}
        {activeSection === 'payments' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Payment Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Contract Value</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {contract.currency} {contract.totalValue?.toLocaleString() || '0.00'}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Funding Status</p>
                  <span className={`inline-block mt-1 px-2 py-1 text-xs font-bold rounded-full ${
                    contract.fundingStatus === 'FUNDED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    contract.fundingStatus === 'FUNDING_PENDING' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {contract.fundingStatus?.replace('_', ' ') || 'UNFUNDED'}
                  </span>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Eligible for Payout</p>
                  <p className="text-2xl font-bold text-[#0D9488] mt-1">
                    {contract.currency} {eligibleForPayout.toLocaleString()}
                  </p>
                </div>
              </div>

              {eligibleForPayout > 0 ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#0D9488]/10 dark:bg-[#0D9488]/20 border border-[#0D9488]/30 rounded-xl">
                  <div>
                    <p className="font-semibold text-[#111827] dark:text-white">You have funds ready to claim!</p>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">
                      {approvedDeliverablesCount} deliverable(s) have been approved by the employer.
                    </p>
                  </div>
                  <Button 
                    onClick={handleClaimPayment}
                    disabled={claiming || contract.fundingStatus !== 'FUNDED'}
                    className="bg-[#0D9488] hover:bg-[#0F766E] text-white whitespace-nowrap"
                  >
                    {claiming ? 'Processing...' : 'Claim Payment'}
                  </Button>
                </div>
              ) : alreadyPaidAmount > 0 ? (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center">
                  <p className="text-green-800 dark:text-green-400 font-semibold">✓ Payout has been released ({contract.currency} {alreadyPaidAmount.toLocaleString()})</p>
                  <p className="text-sm text-green-700 dark:text-green-500 mt-1">Funds are being processed to your account</p>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl text-center">
                  <p className="text-[#6B7280] dark:text-gray-400">No deliverables approved for payout yet. Keep up the great work!</p>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Payout History</h3>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-800">
                {payouts.length > 0 ? (
                  payouts.map((payout: any) => (
                    <div key={payout.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <div>
                        <p className="font-medium text-[#111827] dark:text-white">
                          {payout.description || 'Contract Payout'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(payout.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${payout.status === 'COMPLETED' ? 'text-green-600' : 'text-blue-600'}`}>
                          +{payout.currency} {payout.amount.toLocaleString()}
                        </p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          payout.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {payout.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-[#6B7280] dark:text-gray-400">
                    No payouts have been processed for this contract yet.
                  </div>
                )}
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">{deliverable.title}</h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                        {deliverable.status.replace(/_/g, ' ')}
                      </span>
                      {deliverable.paymentAmount && (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-semibold">
                          {contract.currency} {deliverable.paymentAmount}
                        </span>
                      )}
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
                {saving ? 'Saving...' : 'Log Activity'}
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