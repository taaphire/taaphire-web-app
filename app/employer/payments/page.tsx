'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function EmployerPaymentsPage() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [releaseModalOpen, setReleaseModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [releaseType, setReleaseType] = useState<'FULL' | 'PARTIAL'>('FULL');
  const [partialAmount, setPartialAmount] = useState<number>(0);
  const [releasing, setReleasing] = useState(false);

  useEffect(() => {
    fetchSchedules();
    // Note: In production, replace EMPLOYER_ID with actual session logic
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await fetch('/api/employer/payments'); // Ensure this endpoint returns schedules with contract/talent data
      const data = await res.json();
      setSchedules(data.schedules || []);
    } catch (error) {
      console.error('Failed to fetch schedules:', error);
    } finally {
      setLoading(false);
    }
  };

  const openReleaseModal = (schedule: any) => {
    setSelectedSchedule(schedule);
    setReleaseType('FULL');
    setPartialAmount(schedule.amount);
    setReleaseModalOpen(true);
  };

  const handleReleasePayment = async () => {
    if (!selectedSchedule) return;
    
    const amountToRelease = releaseType === 'FULL' ? selectedSchedule.amount : partialAmount;

    if (amountToRelease <= 0) {
      alert('Amount must be greater than 0');
      return;
    }
    if (amountToRelease > selectedSchedule.amount) {
      alert('Partial amount cannot exceed the scheduled amount');
      return;
    }

    const confirmed = window.confirm(`Release ${selectedSchedule.currency} ${amountToRelease.toLocaleString()} now?`);
    if (!confirmed) return;

    setReleasing(true);
    try {
      const res = await fetch('/api/payouts/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduleId: selectedSchedule.id,
          contractId: selectedSchedule.contractId,
          talentId: selectedSchedule.contract?.talentId,
          amount: amountToRelease,
          currency: selectedSchedule.currency,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert('Payment released successfully!');
        setReleaseModalOpen(false);
        fetchSchedules();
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

  const getDaysRemaining = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <Link href="/employer/dashboard" className="text-sm text-[#6B7280] hover:text-[#0D9488]">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">Payment Schedule</h1>
        <p className="text-[#6B7280] dark:text-gray-400 mb-8">Track and release payments for approved work</p>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : schedules.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-[#6B7280] dark:text-gray-400">No payment schedules yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {schedules.map((schedule) => {
              const daysRemaining = getDaysRemaining(schedule.dueDate);
              const isOverdue = daysRemaining < 0;
              const isUrgent = daysRemaining <= 3 && daysRemaining >= 0;

              return (
                <div key={schedule.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#111827] dark:text-white">{schedule.milestoneName}</h3>
                      <p className="text-sm text-[#6B7280] dark:text-gray-400">
                        {schedule.contract?.talent?.fullName || 'Talent'} • {schedule.contract?.roleBrief?.title || 'Contract'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#111827] dark:text-white">{schedule.currency} {schedule.amount.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Due Date</p>
                      <p className="font-semibold text-[#111827] dark:text-white">
                        {new Date(schedule.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Days Remaining</p>
                      <p className={`font-semibold ${isOverdue ? 'text-red-600' : isUrgent ? 'text-orange-600' : 'text-green-600'}`}>
                        {isOverdue ? `${Math.abs(daysRemaining)} days overdue` : `${daysRemaining} days`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Status</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                        schedule.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        schedule.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {schedule.status}
                      </span>
                    </div>
                  </div>

                  {schedule.status === 'PENDING' && (
                    <Button onClick={() => openReleaseModal(schedule)} className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                      Release Payment
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Release Payment Modal */}
        {releaseModalOpen && selectedSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800 p-6">
              <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-2">Release Payment</h3>
              <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-6">
                {selectedSchedule.milestoneName} for {selectedSchedule.contract?.talent?.fullName || 'Talent'}
              </p>

              <div className="space-y-4 mb-6">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="releaseType"
                      value="FULL"
                      checked={releaseType === 'FULL'}
                      onChange={(e) => setReleaseType(e.target.value as 'FULL' | 'PARTIAL')}
                      className="w-4 h-4 text-[#0D9488]"
                    />
                    <span className="text-sm font-medium text-[#111827] dark:text-white">Full Amount ({selectedSchedule.currency} {selectedSchedule.amount.toLocaleString()})</span>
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
                      Enter Amount (Max: {selectedSchedule.currency} {selectedSchedule.amount.toLocaleString()})
                    </label>
                    <Input
                      type="number"
                      value={partialAmount}
                      onChange={(e) => setPartialAmount(Number(e.target.value))}
                      max={selectedSchedule.amount}
                      min={1}
                      className="w-full"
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
                  disabled={releasing || (releaseType === 'PARTIAL' && (partialAmount <= 0 || partialAmount > selectedSchedule.amount))}
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                >
                  {releasing ? 'Processing...' : 'Confirm Release'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}