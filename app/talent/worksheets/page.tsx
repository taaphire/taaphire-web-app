'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getUserSession } from '@/lib/auth';

export default function TalentWorksheetsPage() {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [worksheets, setWorksheets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContract, setSelectedContract] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hoursWorked: '',
    deliverables: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const session = getUserSession();
      if (!session) {
        router.push('/auth/login');
        return;
      }

      const res = await fetch(`/api/talent/worksheets?email=${session.email}`);
      const data = await res.json();
      setContracts(data.contracts || []);
      setWorksheets(data.worksheets || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContract) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/talent/worksheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: selectedContract.applicationId,
          ...formData,
          hoursWorked: parseFloat(formData.hoursWorked)
        }),
      });

      if (res.ok) {
        alert('Worksheet submitted successfully!');
        setShowForm(false);
        setFormData({ title: '', description: '', hoursWorked: '', deliverables: '' });
        fetchData();
      }
    } catch (error) {
      console.error('Failed to submit worksheet:', error);
    } finally {
      setSubmitting(false);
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold text-[#111827] dark:text-white">Work Worksheets</h1>
            <p className="text-[#6B7280] dark:text-gray-400 mt-1">Track and submit your work for approval</p>
          </div>
          {contracts.length > 0 && (
            <Button
              onClick={() => setShowForm(true)}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
            >
              + Submit Worksheet
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : worksheets.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-[#6B7280] dark:text-gray-400 mb-4">No worksheets submitted yet</p>
            {contracts.length === 0 && (
              <p className="text-sm text-[#6B7280] dark:text-gray-400">You need an active contract to submit worksheets</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {worksheets.map((worksheet) => (
              <div key={worksheet.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white">{worksheet.title}</h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">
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

                <p className="text-sm text-[#111827] dark:text-white mb-3">{worksheet.description}</p>

                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">Hours Worked</p>
                    <p className="font-semibold text-[#111827] dark:text-white">{worksheet.hoursWorked} hrs</p>
                  </div>
                  {worksheet.approvedAmount && (
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Approved Amount</p>
                      <p className="font-semibold text-[#0D9488]">${worksheet.approvedAmount}</p>
                    </div>
                  )}
                  {worksheet.reviewNotes && (
                    <div className="md:col-span-3">
                      <p className="text-xs text-[#6B7280] dark:text-gray-400">Review Notes</p>
                      <p className="text-sm text-[#111827] dark:text-white">{worksheet.reviewNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Submit Worksheet Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-4">Submit Worksheet</h2>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Select Contract
                </label>
                <select
                  value={selectedContract?.id || ''}
                  onChange={(e) => setSelectedContract(contracts.find(c => c.id === e.target.value))}
                  className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg"
                >
                  <option value="">Select a contract</option>
                  {contracts.map((contract) => (
                    <option key={contract.id} value={contract.id}>
                      {contract.roleBrief?.title} - {contract.employer?.companyName}
                    </option>
                  ))}
                </select>
              </div>

              {selectedContract && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                      Worksheet Title *
                    </label>
                    <Input
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., Week 1 Development Sprint"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                      Description *
                    </label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg"
                      placeholder="Describe the work completed..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                      Hours Worked *
                    </label>
                    <Input
                      required
                      type="number"
                      step="0.5"
                      value={formData.hoursWorked}
                      onChange={(e) => setFormData({ ...formData, hoursWorked: e.target.value })}
                      placeholder="40"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                      Deliverables (Optional)
                    </label>
                    <textarea
                      value={formData.deliverables}
                      onChange={(e) => setFormData({ ...formData, deliverables: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg"
                      placeholder="List deliverables, links to work, etc."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                    >
                      {submitting ? 'Submitting...' : 'Submit Worksheet'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      className="border-gray-300 dark:border-gray-700"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}