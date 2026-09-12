'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/Logo';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal';

export default function ContractBuilderClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const interviewId = searchParams.get('interviewId');
  const talentId = searchParams.get('talentId');
  const roleBriefId = searchParams.get('roleBriefId');

  const [employer, setEmployer] = useState<any>(null);
  const [role, setRole] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    contractType: 'Project-Based',
    startDate: '',
    endDate: '',
    workArrangement: 'Remote',
    scopeOfWork: '',
    responsibilities: '',
    totalValue: 0, // ✅ Total contract budget
    deliverables: [] as { title: string; description: string; dueDate: string; acceptanceCriteria: string }[]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const empRes = await fetch('/api/employer/dashboard');
        const empData = await empRes.json();
        setEmployer(empData.employer);

        if (roleBriefId) {
          const roleRes = await fetch(`/api/roles/${roleBriefId}`); 
          if (roleRes.ok) {
            const roleData = await roleRes.json();
            setRole(roleData);
            setFormData(prev => ({
              ...prev,
              scopeOfWork: roleData.description || prev.scopeOfWork,
              responsibilities: roleData.description || prev.responsibilities,
            }));
          }
        }
      } catch (error) {
        console.error('Failed to fetch pre-fill data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [talentId, roleBriefId]);

  const addDeliverable = () => {
    setFormData(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, { title: '', description: '', dueDate: '', acceptanceCriteria: '' }]
    }));
  };

  const removeDeliverable = (index: number) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== index)
    }));
  };

  const updateDeliverable = (index: number, field: string, value: string) => {
    const newDeliverables = [...formData.deliverables];
    newDeliverables[index] = { ...newDeliverables[index], [field]: value };
    setFormData(prev => ({ ...prev, deliverables: newDeliverables }));
  };

  const handleSubmit = async (action: 'SAVE_DRAFT' | 'SEND') => {
    if (action === 'SEND' && formData.deliverables.length === 0) {
      alert('Please add at least one deliverable before sending the contract.');
      return;
    }
    if (action === 'SEND' && formData.totalValue <= 0) {
      alert('Please enter a total contract value (budget).');
      return;
    }
    if (action === 'SEND' && !confirm(`Are you sure you want to send this contract with a total value of $${formData.totalValue.toLocaleString()}?`)) return;

    try {
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewId,
          roleBriefId,
          talentId,
          employerId: employer?.id,
          employerName: employer?.companyName,
          title: role?.title || 'Contract',
          action,
          ...formData
        }),
      });

      if (res.ok) {
        alert(action === 'SEND' ? 'Contract sent successfully!' : 'Draft saved.');
        router.push('/employer/contracts');
      } else {
        const err = await res.json();
        alert(`Failed: ${err.error}`);
      }
    } catch (error) {
      console.error('Failed to save contract:', error);
      alert('An error occurred while saving the contract.');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Logo />
          <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-[#111827] dark:text-white">Create Contract</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-1">Pre-filled from your interview. Review the details and add deliverables.</p>
        </div>

        {role && (
          <Button type="button" variant="outline" onClick={() => setIsJobModalOpen(true)} className="w-full sm:w-auto border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            Preview Job Details: {role.title}
          </Button>
        )}

        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Contract Type</label>
              <select className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={formData.contractType} onChange={(e) => setFormData({...formData, contractType: e.target.value})}>
                <option>Full-Time</option><option>Part-Time</option><option>Project-Based</option><option>Fixed-Term</option><option>Ongoing</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Work Arrangement</label>
              <select className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={formData.workArrangement} onChange={(e) => setFormData({...formData, workArrangement: e.target.value})}>
                <option>Remote</option><option>Hybrid</option><option>On-site</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Start Date</label>
              <input type="date" className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">End Date (Optional)</label>
              <input type="date" className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} />
            </div>
          </div>

          {/* ✅ TOTAL CONTRACT VALUE (BUDGET) FIELD */}
          <div className="bg-[#0D9488]/10 dark:bg-[#0D9488]/20 p-6 rounded-xl border border-[#0D9488]/30">
            <label className="block text-lg font-bold text-[#111827] dark:text-white mb-2">
              Total Contract Value (Budget)
            </label>
            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold text-[#6B7280] dark:text-gray-400">$</span>
              <input
                type="number"
                placeholder="e.g., 5000"
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-2xl font-bold text-[#0D9488]"
                value={formData.totalValue || ''}
                onChange={(e) => setFormData({...formData, totalValue: e.target.value ? Number(e.target.value) : 0})}
                min="0"
                step="100"
              />
            </div>
            <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-2">
              This is the total budget for the contract. The talent will see this amount when reviewing the contract.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Scope of Work & Responsibilities</label>
            <textarea rows={4} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" placeholder="Describe what the talent will be responsible for..." value={formData.responsibilities} onChange={(e) => setFormData({...formData, responsibilities: e.target.value})} />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827] dark:text-white">Deliverables</h3>
              <Button type="button" variant="outline" size="sm" onClick={addDeliverable}>+ Add Deliverable</Button>
            </div>

            {formData.deliverables.length === 0 && (
              <p className="text-sm text-[#6B7280] dark:text-gray-400 italic bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 text-center">
                No deliverables added yet. Click "Add Deliverable" to define the scope of work.
              </p>
            )}

            {formData.deliverables.map((d, idx) => (
              <div key={idx} className="relative p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800 space-y-3">
                <button type="button" onClick={() => removeDeliverable(idx)} className="absolute top-3 right-3 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded-full transition-colors" title="Remove Deliverable">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <div>
                  <label className="text-xs font-semibold text-[#6B7280] dark:text-gray-400 uppercase">Deliverable Title</label>
                  <input type="text" placeholder="e.g., Website Homepage" className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] font-semibold" value={d.title} onChange={(e) => updateDeliverable(idx, 'title', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B7280] dark:text-gray-400 uppercase">Description</label>
                  <textarea placeholder="What needs to be done?" rows={2} className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={d.description} onChange={(e) => updateDeliverable(idx, 'description', e.target.value)} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#6B7280] dark:text-gray-400 uppercase">Due Date</label>
                    <input type="date" className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={d.dueDate} onChange={(e) => updateDeliverable(idx, 'dueDate', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6B7280] dark:text-gray-400 uppercase">Acceptance Criteria</label>
                    <input type="text" placeholder="e.g., Responsive, Approved by employer" className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827]" value={d.acceptanceCriteria} onChange={(e) => updateDeliverable(idx, 'acceptanceCriteria', e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4 sticky bottom-6 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-md p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
          <Button variant="outline" onClick={() => handleSubmit('SAVE_DRAFT')}>Save Draft</Button>
          <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8" onClick={() => handleSubmit('SEND')}>
            Preview & Send Contract
          </Button>
        </div>
      </main>

      <JobPreviewModal job={role} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />
    </div>
  );
}