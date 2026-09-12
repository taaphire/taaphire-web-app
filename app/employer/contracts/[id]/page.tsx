'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/Logo';
import Link from 'next/link';

export default function EmployerContractWorkspace() {
  const params = useParams();
  const router = useRouter();
  const contractId = params.id as string;
  
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // ✅ Release Payment Modal State
  const [releaseModalOpen, setReleaseModalOpen] = useState(false);
  const [releaseType, setReleaseType] = useState<'FULL' | 'PARTIAL'>('FULL');
  const [partialAmount, setPartialAmount] = useState<number>(0);
  const [releasing, setReleasing] = useState(false);

  useEffect(() => {
    fetchContract();
  }, [contractId]);

  const fetchContract = async () => {
    try {
      const res = await fetch(`/api/contracts?contractId=${contractId}`);
      const data = await res.json();
      setContract(data.contract);
    } catch (error) {
      console.error('Failed to fetch contract:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeliverableAction = async (deliverableId: string, newStatus: string) => {
    setActionLoading(deliverableId);
    try {
      await fetch('/api/contracts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          deliverableId,
          deliverableStatus: newStatus,
          userId: contract.employerId,
          userName: contract.employer?.companyName,
          userRole: 'EMPLOYER',
          description: newStatus === 'APPROVED' ? 'DELIVERABLE_APPROVED' : 'CHANGES_REQUESTED'
        }),
      });
      fetchContract();
    } catch (error) {
      console.error('Failed to update:', error);
    } finally {
      setActionLoading(null);
    }
  };

  // ✅ Calculate amounts with fallback to contract totalValue
const approvedDeliverables = contract?.deliverables?.filter((d: any) => d.status === 'APPROVED') || [];
const paidDeliverables = approvedDeliverables.filter((d: any) => d.paymentStatus === 'PROCESSING' || d.paymentStatus === 'COMPLETED');
const eligibleDeliverables = approvedDeliverables.filter((d: any) => !d.paymentStatus || d.paymentStatus === 'PENDING');

// Calculate from deliverable paymentAmounts
const amountFromDeliverables = eligibleDeliverables.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0);

// Fallback: If no paymentAmounts but contract has totalValue, distribute proportionally
const eligibleAmount = amountFromDeliverables > 0 
  ? amountFromDeliverables 
  : (contract?.totalValue && eligibleDeliverables.length > 0 
      ? contract.totalValue 
      : 0);

const alreadyReleasedAmount = paidDeliverables.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0) || 
  (contract?.totalValue && paidDeliverables.length > 0 ? contract.totalValue : 0);
  const handleReleasePayment = async () => {
    const amountToRelease = releaseType === 'FULL' ? eligibleAmount : partialAmount;

    if (amountToRelease <= 0) {
      alert('Amount must be greater than 0');
      return;
    }
    if (amountToRelease > eligibleAmount) {
      alert('Partial amount cannot exceed the eligible amount');
      return;
    }

    const confirmed = window.confirm(`Release ${contract.currency} ${amountToRelease.toLocaleString()} to the talent now?`);
    if (!confirmed) return;

    setReleasing(true);
    try {
      const res = await fetch('/api/payouts/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          talentId: contract.talentId,
          amount: amountToRelease,
          currency: contract.currency || 'USD',
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert('Payment released successfully!');
        setReleaseModalOpen(false);
        fetchContract(); // Refresh to update deliverable payment statuses
      } else {
        alert(data.error || 'Failed to release payment');
      }
    } catch (error) {
      console.error('Failed to release payment:', error);
      alert('An error occurred while releasing payment.');
    } finally {
      setReleasing(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;
  if (!contract) return <div className="min-h-screen flex items-center justify-center">Contract not found.</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <Link href="/employer/dashboard?tab=contracts" className="text-sm text-[#6B7280] hover:text-[#0D9488]">← Back to Contracts</Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] dark:text-white">{contract.roleBrief?.title}</h1>
            <p className="text-[#6B7280] dark:text-gray-400 mt-1">with {contract.talent?.fullName}</p>
          </div>
          <div className="text-right">
             <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold rounded-full">
               {contract.status}
             </span>
             
             {/* ✅ Dynamic Release Payment Button */}
             {eligibleAmount > 0 ? (
               <Button 
                 onClick={() => {
                   setReleaseType('FULL');
                   setPartialAmount(eligibleAmount);
                   setReleaseModalOpen(true);
                 }}
                 className="mt-3 bg-[#0D9488] hover:bg-[#0F766E] text-white"
               >
                 Release Payment ({contract.currency} {eligibleAmount.toLocaleString()})
               </Button>
             ) : alreadyReleasedAmount > 0 ? (
               <Button variant="outline" className="mt-3 border-green-300 text-green-600 cursor-not-allowed" disabled>
                 ✓ Payout Released ({contract.currency} {alreadyReleasedAmount.toLocaleString()})
               </Button>
             ) : (
               <Button variant="outline" className="mt-3 border-gray-300 text-gray-500 cursor-not-allowed" disabled>
                 No Payments Due
               </Button>
             )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-4">Deliverables Management</h2>
          <div className="space-y-4">
            {contract.deliverables?.map((d: any) => (
              <div key={d.id} className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-[#111827] dark:text-white">{d.title}</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">{d.description}</p>
                    <p className="text-xs text-[#6B7280] dark:text-gray-500 mt-2">Criteria: {d.acceptanceCriteria}</p>
                    {d.paymentAmount && (
                      <p className="text-xs font-semibold text-[#0D9488] mt-1">Value: {contract.currency} {d.paymentAmount}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 min-w-[150px]">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                      d.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                      d.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {d.status.replace('_', ' ')}
                    </span>
                    
                    {d.status === 'SUBMITTED' && (
                      <div className="flex gap-2 w-full">
                        <Button 
                          size="sm" 
                          onClick={() => handleDeliverableAction(d.id, 'APPROVED')} 
                          disabled={actionLoading === d.id}
                          className="bg-green-600 hover:bg-green-700 text-white flex-1"
                        >
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDeliverableAction(d.id, 'CHANGES_REQUESTED')} 
                          disabled={actionLoading === d.id}
                          className="border-red-300 text-red-600 hover:bg-red-50 flex-1"
                        >
                          Request Changes
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ✅ Release Payment Modal */}
      {releaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-2">Release Payment</h3>
            <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-6">
              For {contract.talent?.fullName} - {contract.roleBrief?.title}
            </p>

            <div className="space-y-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="releaseType"
                    value="FULL"
                    checked={releaseType === 'FULL'}
                    onChange={(e) => setReleaseType(e.target.value as 'FULL' | 'PARTIAL')}
                    className="w-4 h-4 text-[#0D9488]"
                  />
                  <span className="text-sm font-medium text-[#111827] dark:text-white">Full Amount ({contract.currency} {eligibleAmount.toLocaleString()})</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="releaseType"
                    value="PARTIAL"
                    checked={releaseType === 'PARTIAL'}
                    onChange={(e) => setReleaseType(e.target.value as 'FULL' | 'PARTIAL')}
                    className="w-4 h-4 text-[#0D9488]"
                  />
                  <span className="text-sm font-medium text-[#111827] dark:text-white">Partial Amount</span>
                </label>
              </div>

              {releaseType === 'PARTIAL' && (
                <div>
                  <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">
                    Enter Amount (Max: {contract.currency} {eligibleAmount.toLocaleString()})
                  </label>
                  <input
                    type="number"
                    value={partialAmount}
                    onChange={(e) => setPartialAmount(Number(e.target.value))}
                    max={eligibleAmount}
                    min={1}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setReleaseModalOpen(false)} disabled={releasing}>
                Cancel
              </Button>
              <Button 
                onClick={handleReleasePayment} 
                disabled={releasing || (releaseType === 'PARTIAL' && (partialAmount <= 0 || partialAmount > eligibleAmount))}
                className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
              >
                {releasing ? 'Processing...' : 'Confirm Release'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}