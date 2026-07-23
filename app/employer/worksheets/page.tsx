'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function EmployerWorksheetsPage() {
  const router = useRouter();
  const [worksheets, setWorksheets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorksheet, setSelectedWorksheet] = useState<any>(null);
  const [showReview, setShowReview] = useState(false);
  const [reviewData, setReviewData] = useState({
    status: 'APPROVED',
    reviewNotes: '',
    approvedAmount: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchWorksheets();
  }, []);

  const fetchWorksheets = async () => {
    try {
      const res = await fetch('/api/employer/worksheets');
      const data = await res.json();
      setWorksheets(data.worksheets || []);
    } catch (error) {
      console.error('Failed to fetch worksheets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!selectedWorksheet) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/employer/worksheets/${selectedWorksheet.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...reviewData,
          approvedAmount: reviewData.approvedAmount ? parseFloat(reviewData.approvedAmount) : null
        }),
      });

      if (res.ok) {
        alert(`Worksheet ${reviewData.status.toLowerCase()} successfully!`);
        setShowReview(false);
        setSelectedWorksheet(null);
        setReviewData({ status: 'APPROVED', reviewNotes: '', approvedAmount: '' });
        fetchWorksheets();
      }
    } catch (error) {
      console.error('Failed to review worksheet:', error);
    } finally {
      setSubmitting(false);
    }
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
        <h1 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">Worksheet Reviews</h1>
        <p className="text-[#6B7280] dark:text-gray-400 mb-8">Review and approve talent work submissions</p>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : worksheets.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-[#6B7280] dark:text-gray-400">No worksheets to review</p>
          </div>
        ) : (
          <div className="space-y-4">
            {worksheets.map((worksheet) => (
              <div key={worksheet.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white">{worksheet.title}</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">
                      {worksheet.application?.talent?.fullName} • {worksheet.application?.roleBrief?.title}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">
                      Submitted: {new Date(worksheet.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    worksheet.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-700' :
                    worksheet.status === 'UNDER_REVIEW' ? 'bg-yellow-100 text-yellow-700' :
                    worksheet.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {worksheet.status}
                  </span>
                </div>

                <p className="text-sm text-[#111827] dark:text-white mb-4">{worksheet.description}</p>

                <div className="grid md:grid-cols-3 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">Hours Worked</p>
                    <p className="font-semibold text-[#111827] dark:text-white">{worksheet.hoursWorked} hrs</p>
                  </div>
                  {worksheet.deliverables && (
                    <div className="md:col-span-2">
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Deliverables</p>
                      <p className="text-sm text-[#111827] dark:text-white">{worksheet.deliverables}</p>
                    </div>
                  )}
                </div>

                {worksheet.status === 'SUBMITTED' && (
                  <Button
                    onClick={() => {
                      setSelectedWorksheet(worksheet);
                      setShowReview(true);
                    }}
                    className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                  >
                    Review Worksheet
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Review Modal */}
        {showReview && selectedWorksheet && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 max-w-2xl w-full">
              <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-4">Review Worksheet</h2>
              
              <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                <h3 className="font-semibold text-[#111827] dark:text-white mb-2">{selectedWorksheet.title}</h3>
                <p className="text-sm text-[#6B7280] dark:text-gray-400">{selectedWorksheet.description}</p>
                <p className="text-sm text-[#111827] dark:text-white mt-2">Hours: {selectedWorksheet.hoursWorked}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                    Decision
                  </label>
                  <select
                    value={reviewData.status}
                    onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                    className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg"
                  >
                    <option value="APPROVED">Approve</option>
                    <option value="REVISION_REQUESTED">Request Revision</option>
                    <option value="REJECTED">Reject</option>
                  </select>
                </div>

                {reviewData.status === 'APPROVED' && (
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                      Approved Amount (USD) *
                    </label>
                    <Input
                      required
                      type="number"
                      step="0.01"
                      value={reviewData.approvedAmount}
                      onChange={(e) => setReviewData({ ...reviewData, approvedAmount: e.target.value })}
                      placeholder="500.00"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                    Review Notes
                  </label>
                  <textarea
                    value={reviewData.reviewNotes}
                    onChange={(e) => setReviewData({ ...reviewData, reviewNotes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg"
                    placeholder="Add feedback or notes..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleReview}
                    disabled={submitting || (reviewData.status === 'APPROVED' && !reviewData.approvedAmount)}
                    className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                  >
                    {submitting ? 'Processing...' : 'Submit Review'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowReview(false);
                      setSelectedWorksheet(null);
                    }}
                    className="border-gray-300 dark:border-gray-700"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}