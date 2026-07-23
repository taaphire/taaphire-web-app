'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';

export default function EmployerPaymentsPage() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await fetch('/api/employer/payments');
      const data = await res.json();
      setSchedules(data.schedules || []);
    } catch (error) {
      console.error('Failed to fetch schedules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReleasePayment = async (scheduleId: string) => {
    const confirmed = window.confirm('Release this payment now?');
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/employer/payments/${scheduleId}/release`, {
        method: 'POST',
      });

      if (res.ok) {
        alert('Payment released successfully!');
        fetchSchedules();
      }
    } catch (error) {
      console.error('Failed to release payment:', error);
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
                        {schedule.contract?.talent?.fullName} • {schedule.contract?.roleBrief?.title}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#111827] dark:text-white">${schedule.amount.toLocaleString()}</p>
                      <p className="text-sm text-[#6B7280] dark:text-gray-400">{schedule.currency}</p>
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
                      <p className={`font-semibold ${
                        isOverdue ? 'text-red-600' : isUrgent ? 'text-orange-600' : 'text-green-600'
                      }`}>
                        {isOverdue ? `${Math.abs(daysRemaining)} days overdue` : `${daysRemaining} days`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Status</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                        schedule.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        schedule.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {schedule.status}
                      </span>
                    </div>
                  </div>

                  {schedule.status === 'PENDING' && (
                    <Button
                      onClick={() => handleReleasePayment(schedule.id)}
                      className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                    >
                      Release Payment
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}