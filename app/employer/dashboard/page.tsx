'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { TalentPreviewModal } from '@/components/shared/TalentPreviewModal';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal';
import { ShareJobModal } from '@/components/shared/ShareJobModal';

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

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    router.push('/auth/login');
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
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 md:gap-6">
              <Logo />
              <Link href="/" className="hidden md:flex items-center gap-2 text-lg font-bold text-[#0D9488] hover:text-[#0F766E] dark:text-[#2DD4BF] dark:hover:text-[#14B8A6] transition-all group">
                <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Website
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-[#111827] dark:text-white hidden sm:block">{employer?.companyName}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-900/30 text-[#111827] dark:text-white hover:text-red-600 dark:hover:text-red-400 transition-all duration-300 font-medium text-sm"
                title="Sign out"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* UPDATED Navigation Tabs */}
      <div className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'discover', label: 'Discover Talent' },
              { id: 'matches', label: 'Matches' },
              { id: 'messages', label: 'Messages' },
              { id: 'interviews', label: 'Interviews' },
              { id: 'roles', label: 'My Roles' },
              { id: 'contracts', label: 'Contracts' },
              { id: 'payments', label: 'Payments' },
              { id: 'profile', label: 'Profile' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium text-sm capitalize whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-[#0D9488] text-[#0D9488]'
                    : 'border-transparent text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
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

        {activeTab === 'discover' && <DiscoverTalentTab employer={employer} />}
        {activeTab === 'matches' && <EmployerMatchesTab employer={employer} />}
        {activeTab === 'messages' && <EmployerMessagesTab employer={employer} />}
        {activeTab === 'interviews' && <EmployerInterviewsTab employer={employer} />}
        {activeTab === 'roles' && <EmployerRolesTab employer={employer} roleBriefs={roleBriefs} />}
        {activeTab === 'contracts' && <EmployerContractsTab employer={employer} />}
        {activeTab === 'payments' && <EmployerPaymentsTab employer={employer} />}
        {activeTab === 'profile' && <EmployerProfileTab employer={employer} />}
      </main>
    </div>
  );
}

// ==========================================
// TAB COMPONENTS
// ==========================================

function DiscoverTalentTab({ employer }: { employer: any }) {
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTalent, setSelectedTalent] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // ✅ Match Celebration State
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedTalent, setMatchedTalent] = useState<any>(null);
  const [matchedJob, setMatchedJob] = useState<any>(null);

  useEffect(() => {
    fetchDiscoverTalents();
  }, [employer.id]);

  const fetchDiscoverTalents = async () => {
    try {
      const res = await fetch(`/api/employer/discover?employerId=${employer.id}`);
      const data = await res.json();
      setTalents(data.talents || []);
    } catch (error) {
      console.error('Failed to fetch discover talents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipeOnTalent = async (talentId: string, roleBriefId: string, action: string) => {
  try {
    const res = await fetch('/api/employer/swipe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employerId: employer.id,
        talentId: talentId,
        roleBriefId: roleBriefId,
        action: action,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.isMatch) {
        // Show match celebration
        const talent = talents.find(t => t.talent.id === talentId);
        setMatchedTalent(talent?.talent);
        setMatchedJob({ id: roleBriefId, title: talent?.jobTitle });
        setShowMatchModal(true);
      }
      // Remove from list after swipe (both pass and match)
      setTalents(prev => prev.filter(t => t.talent.id !== talentId));
    } else {
      console.error('Swipe failed:', await res.text());
    }
  } catch (error) {
    console.error('Failed to swipe on talent:', error);
    alert('Failed to process swipe. Please try again.');
  }
};
  const handleViewTalent = (talent: any) => {
    setSelectedTalent(talent);
    setIsModalOpen(true);
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    if (score >= 70) return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
    return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Interested Talent</h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Talents who have swiped right on your roles. Swipe right on them to create a match!</p>
      </div>

      {talents.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-[#6B7280] dark:text-gray-400">No interested talent yet. Share your roles to get more visibility!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {talents.map((item: any) => (
            <div key={item.swipeId} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488] transition-all shadow-sm hover:shadow-md">
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  {item.talent.profilePhoto ? (
                    <img src={item.talent.profilePhoto} alt={item.talent.fullName} className="w-20 h-20 rounded-full object-cover border-2 border-[#0D9488]" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold text-2xl">{item.talent.fullName.charAt(0)}</div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <button onClick={() => handleViewTalent(item.talent)} className="text-xl font-bold text-[#111827] dark:text-white hover:text-[#0D9488] dark:hover:text-[#2DD4BF] hover:underline flex items-center gap-2 group text-left transition-colors">
                          {item.talent.fullName}
                          <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                        </button>
                        {item.isVerified && (
                          <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full font-semibold flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#6B7280] dark:text-gray-400">Interested in: <span className="font-medium text-[#0D9488]">{item.jobTitle}</span></p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{item.talent.availability && `${item.talent.availability} · `}{item.talent.hourlyRate && `${item.talent.hourlyRate}`}</p>
                    </div>
                    <div className={`px-4 py-2 rounded-xl font-bold border ${getMatchScoreColor(item.scores.overallMatch)}`}>
                      <div className="text-2xl leading-none">{item.scores.overallMatch}%</div>
                      <div className="text-xs font-medium mt-1">Match Score</div>
                    </div>
                  </div>

                  {item.talent.bio && <p className="text-sm text-[#374151] dark:text-gray-300 mb-3 line-clamp-2">{item.talent.bio}</p>}

                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#6B7280] dark:text-gray-400">Skills Match ({item.scores.skillsMatch}%)</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {item.talent.matchedSkills.slice(0, 5).map((skill: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-md font-medium">{skill}</span>
                      ))}
                      {item.talent.skills.length > 5 && <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded-md">+{item.talent.skills.length - 5} more</span>}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={() => handleSwipeOnTalent(item.talent.id, item.roleBriefId, 'LEFT')} variant="outline" className="border-gray-300 dark:border-gray-700 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      Pass
                    </Button>
                    <Button onClick={() => handleSwipeOnTalent(item.talent.id, item.roleBriefId, 'RIGHT')} className="bg-[#0D9488] hover:bg-[#0F766E] text-white flex-1">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                      Review & Match
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <TalentPreviewModal talent={selectedTalent} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onMatch={selectedTalent ? () => handleSwipeOnTalent(selectedTalent.id, selectedTalent.roleBriefId, 'RIGHT') : undefined} />

      {/* ✅ Match Celebration Modal */}
      {showMatchModal && matchedTalent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-md w-full p-8 text-center border border-[#0D9488]/30">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold text-[#111827] dark:text-white mb-2">It's a Match!</h3>
            <p className="text-[#6B7280] dark:text-gray-400 mb-6">
              You and <span className="font-semibold text-[#0D9488]">{matchedTalent.fullName}</span> are interested in each other for <span className="font-semibold">{matchedJob.title}</span>.
            </p>
            <div className="flex flex-col gap-3">
              <Link href={`/employer/messages?matchId=${matchedJob.id}&talentId=${matchedTalent.id}`}>
                <Button className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                  Start Chatting Now
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setShowMatchModal(false)} className="w-full border-gray-300 dark:border-gray-700">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function EmployerMatchesTab({ employer }: { employer: any }) {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTalent, setSelectedTalent] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [interviewStatuses, setInterviewStatuses] = useState<{[key: string]: boolean}>({});

  useEffect(() => { 
    fetchMatches(); 
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await fetch(`/api/employer/matches?employerId=${employer.id}`);
      const data = await res.json();
      const matchesData = data.matches || [];
      setMatches(matchesData);
      
      // Check interview status for each match
      const statuses: {[key: string]: boolean} = {};
      for (const match of matchesData) {
        const interviewRes = await fetch(`/api/interviews?userId=${employer.id}&userType=employer`);
        const interviewData = await interviewRes.json();
        const hasInterview = interviewData.interviews?.some(
          (interview: any) => interview.matchId === match.id
        );
        statuses[match.id] = hasInterview || false;
      }
      setInterviewStatuses(statuses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewTalent = (talent: any) => {
    setSelectedTalent(talent);
    setIsModalOpen(true);
  };

  const handleScheduleInterview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matchId: selectedMatch.id,
          employerId: employer.id,
          talentId: selectedMatch.talent.id,
          roleBriefId: selectedMatch.roleBrief.id,
          date: formData.get('date'),
          time: formData.get('time'),
          timezone: formData.get('timezone'),
          duration: parseInt(formData.get('duration') as string),
          type: formData.get('type'),
          meetingLink: formData.get('meetingLink'),
          notes: formData.get('notes'),
        }),
      });

      if (res.ok) {
        alert('Interview scheduled successfully! The talent has been notified.');
        setIsScheduleModalOpen(false);
        fetchMatches(); // Refresh to update button state
      } else {
        alert('Failed to schedule interview.');
      }
    } catch (error) {
      console.error('Failed to schedule interview:', error);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Your Matches</h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">You and the talent have both swiped right. Start a conversation or schedule an interview!</p>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No matches yet</h3>
          <p className="text-[#6B7280] dark:text-gray-400">Keep swiping on the Discover tab to find your perfect candidate!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {matches.map((match: any) => (
            <div key={match.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <button onClick={() => handleViewTalent(match.talent)} className="font-semibold text-lg text-[#111827] dark:text-white hover:text-[#0D9488] dark:hover:text-[#2DD4BF] hover:underline text-left transition-colors flex items-center gap-2 group">
                    {match.talent?.fullName || 'Talent'}
                    <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </button>
                  
                  <button onClick={() => { setSelectedJob(match.roleBrief); setIsJobModalOpen(true); }} className="text-sm text-[#6B7280] dark:text-gray-400 mt-1 hover:text-[#0D9488] hover:underline flex items-center gap-1">
                    Matched for: <span className="font-medium text-[#0D9488]">{match.roleBrief?.title || 'Untitled Role'}</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </button>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Matched {new Date(match.createdAt).toLocaleDateString()}</p>
                  
                  <div className="flex flex-wrap gap-2 mt-3">
                    {match.talent?.skills?.slice(0, 3).map((skill: string, idx: number) => (
                      <span key={idx} className="px-2 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs rounded-full font-medium">{skill}</span>
                    ))}
                    {match.talent?.hourlyRate && <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded-full font-medium">{match.talent.hourlyRate}</span>}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Link href={`/employer/messages?matchId=${match.id}`}>
                    <Button variant="outline" className="w-full border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10 whitespace-nowrap">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                      Message
                    </Button>
                  </Link>
                  
                  {/* ✅ Dynamic Button based on Interview Status */}
                  {interviewStatuses[match.id] ? (
                    <Link href="/employer/interviews">
                      <Button variant="outline" className="w-full border-blue-300 text-blue-600 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/20 whitespace-nowrap">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        Interview Stage
                      </Button>
                    </Link>
                  ) : (
                    <Button onClick={() => { setSelectedMatch(match); setIsScheduleModalOpen(true); }} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white whitespace-nowrap">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      Schedule Interview
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <TalentPreviewModal talent={selectedTalent} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />

      {/* Schedule Interview Modal */}
      {isScheduleModalOpen && selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <h3 className="text-xl font-bold text-[#111827] dark:text-white">Schedule Interview</h3>
              <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">with {selectedMatch.talent.fullName} for {selectedMatch.roleBrief.title}</p>
            </div>
            
            <form onSubmit={handleScheduleInterview} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Date</label>
                <input type="date" name="date" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Time</label>
                <input type="time" name="time" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Timezone</label>
                <select name="timezone" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white">
                  <option value="Africa/Nairobi">EAT (Nairobi)</option>
                  <option value="Africa/Lagos">WAT (Lagos)</option>
                  <option value="Europe/London">GMT (London)</option>
                  <option value="America/New_York">EST (New York)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Duration (minutes)</label>
                <select name="duration" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white">
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Interview Type</label>
                <select name="type" required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white">
                  <option value="GOOGLE_MEET">Google Meet</option>
                  <option value="ZOOM">Zoom</option>
                  <option value="MICROSOFT_TEAMS">Microsoft Teams</option>
                  <option value="PHONE">Phone Call</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Meeting Link</label>
                <input type="url" name="meetingLink" placeholder="https://..." className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">Notes & Preparation</label>
                <textarea name="notes" rows={3} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white" placeholder="What should the candidate prepare?" />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsScheduleModalOpen(false)} className="flex-1 border-gray-300 dark:border-gray-700">Cancel</Button>
                <Button type="submit" className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white">Schedule Interview</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
function EmployerInterviewsTab({ employer }: { employer: any }) {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const res = await fetch(`/api/interviews?userId=${employer.id}&userType=employer`);
      const data = await res.json();
      setInterviews(data.interviews || []);
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateInterviewStatus = async (interviewId: string, status: string, notes?: string) => {
    try {
      await fetch(`/api/interviews`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: interviewId, status, ...(notes && { notes }) }),
      });
      fetchInterviews();
    } catch (error) {
      console.error('Failed to update interview status:', error);
    }
  };

  const handleNotSelected = async (interview: any) => {
    if (!confirm(`Are you sure you want to mark ${interview.match.talent.fullName} as "Not Selected"?`)) return;
    const reason = prompt("Please provide a brief reason (optional):");
    const finalNotes = interview.notes 
      ? `${interview.notes}\n\n[Not Selected]: ${reason || 'No reason provided'}` 
      : `[Not Selected]: ${reason || 'No reason provided'}`;
    
    await updateInterviewStatus(interview.id, 'NOT_SELECTED', finalNotes);
  };

  const handleSaveNotes = async (interviewId: string) => {
    const currentInterview = interviews.find(i => i.id === interviewId);
    await updateInterviewStatus(interviewId, currentInterview?.status || 'SCHEDULED', notesText);
    setEditingNotesId(null);
    setNotesText('');
  };

  const handleViewJob = (job: any) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Interviews</h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">Manage upcoming and past interviews with candidates.</p>
      </div>

      {interviews.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <div className="text-5xl mb-4">📅</div>
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No interviews scheduled</h3>
          <p className="text-[#6B7280] dark:text-gray-400">Schedule an interview from your Matches tab to get started.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {interviews.map((interview: any) => (
            <div key={interview.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <button onClick={() => handleViewJob(interview.roleBrief)} className="text-lg font-semibold text-[#0D9488] hover:underline flex items-center gap-2 mb-2">
                    {interview.roleBrief?.title || 'Interview'}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </button>
                  
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-3">with {interview.match?.talent?.fullName || 'Candidate'}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white">
                      <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span>{new Date(interview.date).toLocaleDateString()} at {interview.time} ({interview.timezone})</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white">
                      <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <span>{interview.duration} minutes</span>
                    </div>
                    {interview.meetingLink && (
                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                        <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] hover:underline">Join Meeting</a>
                      </div>
                    )}
                  </div>

                  {/* Notes Section */}
                  {editingNotesId === interview.id ? (
                    <div className="mb-4">
                      <textarea value={notesText} onChange={(e) => setNotesText(e.target.value)} placeholder="Add notes (visible to talent)..." className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] mb-2" rows={3} />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleSaveNotes(interview.id)} className="bg-[#0D9488]">Save Notes</Button>
                        <Button size="sm" variant="outline" onClick={() => { setEditingNotesId(null); setNotesText(''); }}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    interview.notes && (
                      <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-900/50">
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-400 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          Interview Notes:
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mt-1 whitespace-pre-wrap">{interview.notes}</p>
                      </div>
                    )
                  )}
                </div>

                <div className="flex flex-col items-end gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    interview.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    interview.status === 'CONFIRMED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    interview.status === 'COMPLETED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                    interview.status === 'NOT_SELECTED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                  }`}>
                    {interview.status.replace('_', ' ')}
                  </span>
                  
                  <div className="flex flex-col gap-2 w-40">
                    {(interview.status === 'SCHEDULED' || interview.status === 'CONFIRMED') && (
                      <Button size="sm" variant="outline" onClick={() => { setNotesText(interview.notes || ''); setEditingNotesId(interview.id); }} className="border-[#0D9488] text-[#0D9488]">
                        Add Notes
                      </Button>
                    )}

                    {/* ✅ NEW: Hire & Contract Button (Only for COMPLETED) */}
                    {interview.status === 'COMPLETED' && (
                      <Link href={`/employer/contracts/new?interviewId=${interview.id}&talentId=${interview.match.talent.id}&roleBriefId=${interview.roleBrief.id}`}>
                        <Button size="sm" className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white">
                          Hire & Contract
                        </Button>
                      </Link>
                    )}

                    {/* ✅ NEW: Not Selected Button (Only for COMPLETED) */}
                    {interview.status === 'COMPLETED' && (
                      <Button size="sm" variant="outline" onClick={() => handleNotSelected(interview)} className="w-full border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20">
                        Not Selected
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />
    </motion.div>
  );
}
function EmployerMessagesTab({ employer }: { employer: any }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
        <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-2">Messages</h3>
        <p className="text-[#6B7280] dark:text-gray-400">Real-time chat interface with matched candidates will be rendered here.</p>
      </div>
    </motion.div>
  );
}

function EmployerRolesTab({ employer, roleBriefs }: { employer: any; roleBriefs: any[] }) {
  // ✅ State for Share Job Modal
  const [shareJob, setShareJob] = useState<any>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Role Briefs</h2>
        <Link href="/employer/roles/new">
          <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">+ Create Role</Button>
        </Link>
      </div>
      
      {roleBriefs.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-[#6B7280] dark:text-gray-400 mb-4">No roles created yet</p>
          <Link href="/employer/roles/new">
            <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">Create Your First Role</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {roleBriefs.map((role: any) => (
            <div key={role.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
              <div className="flex items-start justify-between">
                <div className="flex-1">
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
                
                <div className="text-right flex flex-col items-end gap-2">
                  <p className="text-lg font-bold text-[#111827] dark:text-white">
                    ${Number(role.salaryMin).toLocaleString()} - ${Number(role.salaryMax).toLocaleString()}
                  </p>
                  <p className="text-sm text-[#6B7280] dark:text-gray-400">{role.currency}</p>
                  
                  {/* ✅ Share Job Button */}
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => setShareJob(role)}
                    className="text-[#0D9488] hover:bg-[#0D9488]/10 mt-2"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                    Share
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* ✅ Render the Share Modal */}
      <ShareJobModal job={shareJob} isOpen={!!shareJob} onClose={() => setShareJob(null)} />
    </div>
  );
}
function EmployerContractsTab({ employer }: { employer: any }) {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  
  // ✅ ADD THESE MISSING STATE VARIABLES HERE
  const [fundingId, setFundingId] = useState<string | null>(null);
  const [fundingError, setFundingError] = useState<string | null>(null);

  useEffect(() => {
    if (employer?.id) {
      fetchContracts();
    }
  }, [employer?.id]);

  const fetchContracts = async () => {
    try {
      const res = await fetch(`/api/contracts?userId=${employer.id}&userType=employer&status=ALL`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch (error) {
      console.error('Failed to fetch employer contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFundContract = async (contractId: string, amount: number) => {
    setFundingId(contractId);
    setFundingError(null);

    try {
      const res = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId, provider: 'flutterwave' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize payment');

      // Redirect to payment provider
      window.location.href = data.authorizationUrl;
    } catch (error: any) {
      console.error('Funding error:', error);
      setFundingError(error.message || 'Failed to initiate payment. Please try again.');
      setFundingId(null); // Reactivate button
      
      // Auto-hide error after 4 seconds
      setTimeout(() => setFundingError(null), 4000);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  const filteredContracts = activeFilter === 'ALL' 
    ? contracts 
    : contracts.filter(c => c.status === activeFilter || (activeFilter === 'PENDING' && (c.status === 'PENDING_ACCEPTANCE' || c.status === 'CHANGES_REQUESTED')));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Employment Contracts</h2>
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-1">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'PENDING', label: 'Pending' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'COMPLETED', label: 'Completed' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`pb-2 px-3 text-sm font-medium border-b-2 transition-colors ${
                activeFilter === tab.id 
                  ? 'border-[#0D9488] text-[#0D9488]' 
                  : 'border-transparent text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredContracts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-[#6B7280] dark:text-gray-400">No contracts found in this category.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredContracts.map((contract: any) => {
            const total = contract.deliverables?.length || 0;
            const approved = contract.deliverables?.filter((d: any) => d.status === 'APPROVED').length || 0;
            const progress = total > 0 ? Math.round((approved / total) * 100) : 0;
            const totalValue = contract.totalValue || contract.deliverables?.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0) || 0;
            const isFunded = contract.fundingStatus === 'FUNDED';

            return (
              <div key={contract.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        contract.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        contract.status === 'PENDING_ACCEPTANCE' || contract.status === 'CHANGES_REQUESTED' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        contract.status === 'COMPLETED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {contract.status.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        isFunded ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        contract.fundingStatus === 'FUNDING_PENDING' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {contract.fundingStatus?.replace('_', ' ') || 'UNFUNDED'}
                      </span>
                      <span className="text-xs text-[#6B7280] dark:text-gray-500">
                        {new Date(contract.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white">{contract.roleBrief?.title || 'Contract'}</h3>
                    <p className="text-[#6B7280] dark:text-gray-400">{contract.talent?.fullName || 'Talent Name'}</p>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">Start: {new Date(contract.startDate).toLocaleDateString()}</p>
                    
                    {/* Contract Value */}
                    <div className="mt-2 flex items-center gap-4">
                      <div className="text-sm">
                        <span className="text-[#6B7280] dark:text-gray-400">Value: </span>
                        <span className="font-bold text-[#111827] dark:text-white">${totalValue.toLocaleString()} {contract.currency}</span>
                      </div>
                    </div>
                    
                    {contract.status === 'ACTIVE' && (
                      <div className="mt-4 w-full max-w-xs">
                        <div className="flex justify-between text-xs font-medium text-[#6B7280] dark:text-gray-400 mb-1">
                          <span>Progress</span>
                          <span>{progress}% ({approved}/{total} Deliverables)</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div className="bg-[#0D9488] h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2 min-w-[160px] relative">
                    {/* ✅ Fading Error Message */}
                    {fundingError && fundingId === contract.id && (
                      <div className="absolute -top-10 left-0 right-0 bg-red-500 text-white text-xs py-2 px-3 rounded-lg shadow-lg animate-pulse z-10 text-center">
                        {fundingError}
                      </div>
                    )}

                    {/* Fund Contract Button */}
                    {!isFunded && contract.status !== 'DRAFT' && (
                      <Button 
                        onClick={() => handleFundContract(contract.id, totalValue)}
                        disabled={fundingId === contract.id} // Disable only if this specific contract is loading
                        className={`w-full transition-all ${
                          fundingId === contract.id 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                        }`}
                      >
                        {fundingId === contract.id ? (
                          <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                          </span>
                        ) : (
                          `Fund Contract ($${totalValue})`
                        )}
                      </Button>
                    )}
                    
                    <Button 
                      onClick={() => router.push(`/employer/contracts/${contract.id}`)} 
                      variant="outline"
                      className="border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10 w-full"
                    >
                      Manage Contract
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
function EmployerPaymentsTab({ employer }: { employer: any }) {
  const [payments, setPayments] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalSpent: 0,
    activeContracts: 0,
    pendingPayments: 0,
    completedPayments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (employer?.id) {
      fetchPayments();
    }
  }, [employer?.id]);

const fetchPayments = async () => {
  try {
    const [paymentsRes, payoutsRes] = await Promise.all([
      fetch(`/api/payments?userId=${employer.id}&userType=employer`),
      fetch(`/api/payouts?employerId=${employer.id}`)
    ]);
    
    const paymentsData = await paymentsRes.json();
    const payoutsData = await payoutsRes.json();
    
    const paymentsList = paymentsData.payments || [];
    const payoutsList = payoutsData.payouts || [];
    
    setPayments(paymentsList);
    setPayouts(payoutsList);
    
    // ✅ ALWAYS calculate stats from actual payment data (ledger-based)
    const completedPayments = paymentsList.filter((p: any) => p.status === 'COMPLETED');
    const pendingPayments = paymentsList.filter((p: any) => p.status === 'PENDING' || p.status === 'PROCESSING');
    const processingPayouts = payoutsList.filter((p: any) => p.status === 'PROCESSING' || p.status === 'PENDING');
    
    const totalSpent = completedPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
    const totalPending = pendingPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) +
                        processingPayouts.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
    
    setStats({
      totalSpent,
      activeContracts: 1, // You can fetch this separately if needed
      pendingPayments: pendingPayments.length + processingPayouts.length,
      completedPayments: completedPayments.length
    });
  } catch (error) {
    console.error('Failed to fetch payments:', error);
  } finally {
    setLoading(false);
  }
};

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  // ✅ Safe access to stats properties to prevent undefined crashes
  const safeStats = {
    totalSpent: stats.totalSpent || 0,
    activeContracts: stats.activeContracts || 0,
    pendingPayments: stats.pendingPayments || 0,
    completedPayments: stats.completedPayments || 0
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Payments & Billing</h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">Track your contract funding and payment history</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-[#6B7280] dark:text-gray-400">Total Spent</p>
          <p className="text-3xl font-bold text-[#111827] dark:text-white mt-2">${safeStats.totalSpent.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-[#6B7280] dark:text-gray-400">Active Contracts</p>
          <p className="text-3xl font-bold text-[#111827] dark:text-white mt-2">{safeStats.activeContracts}</p>
        </div>
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-[#6B7280] dark:text-gray-400">Pending Payments</p>
          <p className="text-3xl font-bold text-yellow-600 mt-2">{safeStats.pendingPayments}</p>
        </div>
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <p className="text-sm text-[#6B7280] dark:text-gray-400">Completed</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{safeStats.completedPayments}</p>
        </div>
      </div>

      {/* Payment History Table */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-bold text-[#111827] dark:text-white">Payment History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900/50 text-[#6B7280] dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Contract</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Provider</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#6B7280] dark:text-gray-400">
                    No payments yet. Fund your first contract to get started.
                  </td>
                </tr>
              ) : (
                payments.map((payment: any) => (
                  <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/30">
                    <td className="px-6 py-4 text-[#111827] dark:text-white">
                      {new Date(payment.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-[#111827] dark:text-white">
                      {payment.contract?.title || 'Contract'}
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#111827] dark:text-white">
                      ${payment.amount ? payment.amount.toLocaleString() : '0'} {payment.currency || 'USD'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        payment.status === 'COMPLETED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        payment.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#6B7280] dark:text-gray-400">
                      {payment.provider || 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Payouts Section */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden mt-8">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-bold text-[#111827] dark:text-white">Recent Talent Payouts</h3>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-800">
          {payouts.length > 0 ? (
            payouts.slice(0, 5).map((payout: any) => (
              <div key={payout.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50">
                <div>
                  <p className="font-medium text-[#111827] dark:text-white">
                    {payout.contract?.roleBrief?.title || 'Contract Payout'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {payout.contract?.talent?.fullName || 'Talent'} • {new Date(payout.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#111827] dark:text-white">-{payout.currency} {payout.amount.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    payout.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 
                    payout.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {payout.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-[#6B7280] dark:text-gray-400">
              No payouts have been released yet.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
function EmployerProfileTab({ employer }: { employer: any }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Company Profile</h2>
          <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">Manage your company details and verification status.</p>
        </div>
        <Link href="/employer/profile/edit">
          <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white flex items-center gap-2 shadow-lg shadow-[#0D9488]/20">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            Edit Profile
          </Button>
        </Link>
      </div>

      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
        {/* Profile Header Banner */}
        <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] h-32 relative">
          <div className="absolute -bottom-10 left-6 sm:left-8">
            <div className="w-20 h-20 rounded-2xl bg-white dark:bg-[#111827] border-4 border-white dark:border-[#111827] flex items-center justify-center text-3xl font-bold text-[#0D9488] shadow-lg">
              {employer.companyName?.charAt(0).toUpperCase() || 'C'}
            </div>
          </div>
          <div className="absolute top-4 right-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md ${
              employer.isVerified 
                ? 'bg-green-500/20 text-green-100 border border-green-400/30' 
                : 'bg-yellow-500/20 text-yellow-100 border border-yellow-400/30'
            }`}>
              {employer.isVerified ? (
                <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> Verified</>
              ) : (
                <><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Pending Verification</>
              )}
            </span>
          </div>
        </div>

        {/* Profile Body */}
        <div className="pt-12 pb-8 px-6 sm:px-8">
          <h3 className="text-2xl font-bold text-[#111827] dark:text-white mb-1">{employer.companyName}</h3>
          <p className="text-[#6B7280] dark:text-gray-400 mb-8 flex items-center gap-2">
            {employer.industry || 'Industry not specified'} 
            <span className="text-gray-300 dark:text-gray-600">•</span> 
            {employer.companySize || 'Company size not specified'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {/* Company Details Section */}
            <div className="space-y-6">
              <h4 className="text-xs font-bold text-[#6B7280] dark:text-gray-500 uppercase tracking-wider flex items-center gap-2">
                <svg className="w-4 h-4 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                Company Details
              </h4>
              <div className="space-y-5">
                <div>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 mb-1">Country / Region</p>
                  <p className="text-sm font-medium text-[#111827] dark:text-white flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" /></svg>
                    {employer.country || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 mb-1">Company Website</p>
                  {employer.website ? (
                    <a href={employer.website} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#0D9488] hover:underline flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      {employer.website}
                    </a>
                  ) : (
                    <p className="text-sm text-gray-400 italic">Not specified</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 mb-1">Tax ID / Registration</p>
                  <p className="text-sm font-medium text-[#111827] dark:text-white">{employer.taxId || 'Not provided'}</p>
                </div>
              </div>
            </div>

            {/* Billing & Contact Section */}
            <div className="space-y-6">
              <h4 className="text-xs font-bold text-[#6B7280] dark:text-gray-500 uppercase tracking-wider flex items-center gap-2">
                <svg className="w-4 h-4 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                Billing & Contact
              </h4>
              <div className="space-y-5">
                <div>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 mb-1">Billing Email</p>
                  <p className="text-sm font-medium text-[#111827] dark:text-white flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>
                    {employer.billingEmail || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 mb-1">Billing Address</p>
                  <p className="text-sm font-medium text-[#111827] dark:text-white">{employer.billingAddress || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500 mb-1">Payment Method</p>
                  <p className="text-sm font-medium text-[#111827] dark:text-white capitalize">{employer.paymentMethod ? employer.paymentMethod.replace('_', ' ') : 'None added'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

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