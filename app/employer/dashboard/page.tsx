'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';

// 1. Extract the dashboard logic into a separate component
function EmployerDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [employer, setEmployer] = useState<any>(null);
  const [roleBriefs, setRoleBriefs] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/employer/dashboard');
      const data = await res.json();
      
      setEmployer(data.employer);
      setRoleBriefs(data.roleBriefs || []);
      setContracts(data.contracts || []);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
      setRoleBriefs([]);
      setContracts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  if (!employer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="text-center">
          <p className="text-[#6B7280] dark:text-gray-400 mb-4">No employer profile found.</p>
          <Link href="/employer/signup">
            <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">Create Company Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      {/* Header */}
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Logo />
            <div className="flex items-center gap-4">
              <span className="text-sm text-[#6B7280] dark:text-gray-400 hidden sm:block">{employer?.companyName}</span>
              <button
                onClick={() => {
                  localStorage.clear();
                  router.push('/employer/signup');
                }}
                className="text-sm text-[#6B7280] hover:text-[#0D9488] font-medium"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <div className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-6 overflow-x-auto no-scrollbar">
            {['overview', 'roles', 'contracts', 'compliance', 'invoices'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 font-medium text-sm capitalize whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'border-[#0D9488] text-[#0D9488]'
                    : 'border-transparent text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <p className="text-sm text-[#6B7280] dark:text-gray-400">Active Roles</p>
                <p className="text-3xl font-bold text-[#111827] dark:text-white mt-2">
                  {roleBriefs.filter((r: any) => r.status === 'PUBLISHED').length}
                </p>
              </div>
              <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <p className="text-sm text-[#6B7280] dark:text-gray-400">Active Contracts</p>
                <p className="text-3xl font-bold text-[#111827] dark:text-white mt-2">
                  {contracts.filter((c: any) => c.status === 'ACTIVE').length}
                </p>
              </div>
              <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <p className="text-sm text-[#6B7280] dark:text-gray-400">Pending Invoices</p>
                <p className="text-3xl font-bold text-[#111827] dark:text-white mt-2">0</p>
              </div>
              <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <p className="text-sm text-[#6B7280] dark:text-gray-400">Countries</p>
                <p className="text-3xl font-bold text-[#111827] dark:text-white mt-2">
                  {new Set(contracts.map((c: any) => c.talent?.country).filter(Boolean)).size}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] rounded-2xl p-8 text-white shadow-lg">
              <h2 className="text-2xl font-display font-bold mb-4">Ready to Hire?</h2>
              <p className="text-white/90 mb-6 max-w-2xl">
                Create a role brief to start matching with verified African talent.
              </p>
              <Link href="/employer/roles/new">
                <Button className="bg-white text-[#0D9488] hover:bg-gray-100 font-semibold px-6">
                  Create New Role
                </Button>
              </Link>
            </div>

            {/* Recent Activity */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Recent Roles</h3>
              {roleBriefs.length === 0 ? (
                <p className="text-[#6B7280] dark:text-gray-400">No roles created yet. <Link href="/employer/roles/new" className="text-[#0D9488] hover:underline">Create your first role</Link>.</p>
              ) : (
                <div className="space-y-3">
                  {roleBriefs.slice(0, 3).map((role: any) => (
                    <div key={role.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                      <div>
                        <p className="font-medium text-[#111827] dark:text-white">{role.title}</p>
                        <p className="text-sm text-[#6B7280] dark:text-gray-400">{role.country} • {role.employmentType}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        role.status === 'PUBLISHED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        role.status === 'DRAFT' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {role.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'roles' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Role Briefs</h2>
              <Link href="/employer/roles/new">
                <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                  + Create Role
                </Button>
              </Link>
            </div>

            {roleBriefs.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                <p className="text-[#6B7280] dark:text-gray-400 mb-4">No roles created yet</p>
                <Link href="/employer/roles/new">
                  <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                    Create Your First Role
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4">
                {roleBriefs.map((role: any) => (
                  <div key={role.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#111827] dark:text-white">{role.title}</h3>
                        <p className="text-[#6B7280] dark:text-gray-400 mt-1">{role.country} • {role.employmentType}</p>
                        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-2 line-clamp-2">{role.description}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {role.skills.map((skill: string, idx: number) => (
                            <span key={idx} className="px-2 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#111827] dark:text-white">
                          ${Number(role.salaryMin).toLocaleString()} - ${Number(role.salaryMax).toLocaleString()}
                        </p>
                        <p className="text-sm text-[#6B7280] dark:text-gray-400">{role.currency}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'contracts' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Employment Contracts</h2>
            
            {contracts.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                <p className="text-[#6B7280] dark:text-gray-400">No active contracts yet.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {contracts.map((contract: any) => (
                  <div key={contract.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#111827] dark:text-white">{contract.talent?.fullName || 'Talent Name'}</h3>
                        <p className="text-[#6B7280] dark:text-gray-400">{contract.roleBrief?.title || 'Role'}</p>
                        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
                          Start: {new Date(contract.startDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#111827] dark:text-white">
                          ${Number(contract.grossSalary).toLocaleString()}/{contract.employmentType === 'FULL_TIME' ? 'mo' : 'hr'}
                        </p>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          contract.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          contract.status === 'DRAFT' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}>
                          {contract.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Compliance Dashboard</h2>
            
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Active Employees by Country</h3>
              <div className="space-y-3">
                {Array.from(new Set(contracts.map((c: any) => c.talent?.country).filter(Boolean))).map((country: any) => {
                  const count = contracts.filter((c: any) => c.talent?.country === country && c.status === 'ACTIVE').length;
                  return (
                    <div key={country} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                      <span className="font-medium text-[#111827] dark:text-white">{country}</span>
                      <span className="px-3 py-1 bg-[#0D9488]/10 text-[#0D9488] rounded-full text-sm font-semibold">
                        {count} employee{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                  );
                })}
                {contracts.length === 0 && <p className="text-[#6B7280] dark:text-gray-400">No active employees yet.</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Invoices & Billing</h2>
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <p className="text-[#6B7280] dark:text-gray-400">
                Invoices will appear here once you have active contracts. You'll receive one consolidated invoice per month covering all employees.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// 2. Wrap the component in a Suspense boundary in the default export
export default function EmployerDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    }>
      <EmployerDashboardContent />
    </Suspense>
  );
}