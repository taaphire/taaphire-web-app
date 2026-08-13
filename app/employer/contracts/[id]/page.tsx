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
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] dark:text-white">{contract.roleBrief?.title}</h1>
            <p className="text-[#6B7280] dark:text-gray-400 mt-1">with {contract.talent?.fullName}</p>
          </div>
          <div className="text-right">
             <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold rounded-full">
               {contract.status}
             </span>
             {/* Placeholder for Payment Release */}
             <Button variant="outline" className="mt-2 border-green-300 text-green-600 hover:bg-green-50">
               Release Payment
             </Button>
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
    </div>
  );
}