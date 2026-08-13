'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/Logo';

export default function EmployerContractsPage() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    try {
      const res = await fetch(`/api/contracts?userId=EMPLOYER_ID&userType=employer&status=ALL`); // Replace EMPLOYER_ID with actual logic
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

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

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#111827] dark:text-white mb-2">Contracts</h1>
          <p className="text-[#6B7280] dark:text-gray-400">Manage all your employment contracts</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800 mb-6">
          {[
            { id: 'ALL', label: 'All Contracts' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'PENDING_ACCEPTANCE', label: 'Pending' },
            { id: 'COMPLETED', label: 'Completed' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeFilter === tab.id 
                  ? 'border-[#0D9488] text-[#0D9488]' 
                  : 'border-transparent text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Contracts List */}
        <div className="grid gap-4">
          {contracts.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
              <p className="text-[#6B7280] dark:text-gray-400">No contracts found.</p>
            </div>
          ) : (
            contracts.map(contract => (
              <div key={contract.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#111827] dark:text-white">{contract.roleBrief?.title}</h3>
                    <p className="text-[#6B7280] dark:text-gray-400">{contract.talent?.fullName}</p>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-2">
                      {new Date(contract.startDate).toLocaleDateString()} – {contract.endDate ? new Date(contract.endDate).toLocaleDateString() : 'Ongoing'}
                    </p>
                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                      contract.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      contract.status === 'PENDING_ACCEPTANCE' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      {contract.status.replace('_', ' ')}
                    </span>
                  </div>
                  <Link href={`/employer/contracts/${contract.id}`}>
                    <Button>View Details</Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}