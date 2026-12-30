'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import {
  Badge,
  Button,
  EmptyState,
  FourDotLoader,
  ProgressBar,
  Reveal,
  ThemeSwitch,
  cn,
} from '@/components/ds';
import {
  DashboardLoading,
  SlidingTabs,
  controlClass,
  labelClass,
  statusTone,
  surfaceClass,
} from '@/components/dashboard/ui';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  FileText,
  Globe,
  Heart,
  Link2,
  MessageSquare,
  Plus,
  Share2,
  Users,
  X,
} from 'lucide-react';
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
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // ✅ Single, consolidated effect for auth check and data fetching
  useEffect(() => {
    const checkAuthAndFetchData = async () => {
      try {
        const res = await fetch('/api/employer/dashboard');
        
        // If response is 401 or 403, user is not authenticated
        if (res.status === 401 || res.status === 403) {
          setIsAuthenticated(false);
          router.push('/employer/login');
          return;
        }
        
        const data = await res.json();
        setIsAuthenticated(true);
        setEmployer(data.employer);
        setRoleBriefs(data.roleBriefs || []);
        setContracts(data.contracts || []);
      } catch (error) {
        console.error('Failed to fetch dashboard:', error);
        setIsAuthenticated(false);
        router.push('/employer/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuthAndFetchData();
  }, [router]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    router.push('/employer/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-page">
        <FourDotLoader label="Loading dashboard" />
      </div>
    );
  }

  // ✅ Show loading state while redirecting unauthenticated users
  if (isAuthenticated === false) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-page">
        <FourDotLoader label="Redirecting to login..." />
      </div>
    );
  }

  // ✅ If authenticated but no profile exists yet
  if (!employer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page px-4">
        <div className={cn(surfaceClass, 'p-8 text-center max-w-md w-full')}>
          <p className="text-ink-muted mb-5">No employer profile found.</p>
          <Link href="/employer/signup">
            <Button>Create Company Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-ink transition-colors duration-200">
      {/* Header */}
      <header className="bg-surface border-b border-line sticky top-0 z-30 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 md:gap-6 min-w-0">
              <Link href="/" className="flex items-center group shrink-0" aria-label="TaapHire home">
                <Logo size="sm" />
              </Link>

              <Link href="/" className="hidden md:flex items-center gap-2 text-sm font-semibold text-brand-ink hover:text-brand-deep transition-colors group">
                <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Website
              </Link>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-sm font-semibold text-ink hidden xl:block truncate max-w-[180px]">{employer?.companyName}</span>
              <ThemeSwitch />
              <button
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 px-3 py-2 rounded-control border border-line bg-surface text-ink-muted hover:bg-danger-soft hover:text-danger-ink hover:border-danger-line transition-colors duration-200 font-medium text-sm"
                title="Sign out"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-surface border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <SlidingTabs
            label="Employer dashboard sections"
            value={activeTab}
            onChange={setActiveTab}
            items={[
              { id: 'overview', label: 'Overview' },
              { id: 'discover', label: 'Discover Talent' },
              { id: 'matches', label: 'Matches' },
              { id: 'messages', label: 'Messages' },
              { id: 'interviews', label: 'Interviews' },
              { id: 'roles', label: 'My Roles' },
              { id: 'contracts', label: 'Contracts' },
              { id: 'payments', label: 'Payments' },
              { id: 'profile', label: 'Profile' }
            ]}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[
                {
                  label: 'Active Roles',
                  icon: Briefcase,
                  value: roleBriefs.filter((r: any) => r.status === 'PUBLISHED').length,
                },
                {
                  label: 'Active Contracts',
                  icon: FileText,
                  value: contracts.filter((c: any) => c.status === 'ACTIVE').length,
                },
                { label: 'Pending Invoices', icon: CreditCard, value: 0 },
                {
                  label: 'Countries',
                  icon: Globe,
                  value: new Set(contracts.map((c: any) => c.talent?.country).filter(Boolean)).size,
                },
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Reveal key={stat.label} delay={index * 60} className="h-full">
                    <div className={cn(surfaceClass, 'h-full p-6 flex items-start justify-between gap-3 transition-shadow duration-200 hover:shadow-md')}>
                      <div>
                        <p className="text-sm font-medium text-ink-muted">{stat.label}</p>
                        <p className="text-3xl font-display font-bold text-ink mt-2 tabular-nums">{stat.value}</p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand-soft text-brand-ink">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={120}>
              <div className="bg-gradient-to-r from-brand-strong to-brand-deep rounded-surface p-6 sm:p-8 text-white shadow-lg">
                <h2 className="text-2xl font-display font-bold mb-3">Ready to Hire?</h2>
                <p className="text-white/90 mb-6 max-w-2xl text-sm sm:text-base">
                  Create a role brief to start matching with verified international talent.
                </p>
                <Link href="/employer/roles/new">
                  <Button variant="secondary" className="px-6">
                    <Plus className="w-4 h-4" />
                    Create New Role
                  </Button>
                </Link>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className={cn(surfaceClass, 'p-6')}>
                <h3 className="text-lg font-display font-semibold text-ink mb-4">Recent Roles</h3>
                {roleBriefs.length === 0 ? (
                  <EmptyState
                    icon={<Briefcase className="h-5 w-5" />}
                    title="No roles created yet"
                    description="Create your first role to start matching with verified international talent."
                    action={
                      <Link href="/employer/roles/new">
                        <Button variant="secondary" className="min-h-[40px] px-4">Create your first role</Button>
                      </Link>
                    }
                  />
                ) : (
                  <div className="space-y-3">
                    {roleBriefs.slice(0, 3).map((role: any) => (
                      <div key={role.id} className="flex flex-wrap items-center justify-between gap-3 p-4 bg-surface-subtle border border-line rounded-panel transition-colors hover:border-brand-line">
                        <div>
                          <p className="font-medium text-ink">{role.title}</p>
                          <p className="text-sm text-ink-muted">{role.country} • {role.employmentType}</p>
                        </div>
                        <Badge tone={role.status === 'PUBLISHED' ? 'success' : role.status === 'DRAFT' ? 'neutral' : 'primary'}>
                          {role.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        )}

        {activeTab === 'discover' && <DiscoverTalentTab employer={employer} />}
        {activeTab === 'matches' && <EmployerMatchesTab employer={employer} />}
        {activeTab === 'messages' && <EmployerMessagesTab employer={employer} />}
        {activeTab === 'interviews' && <EmployerInterviewsTab employer={employer} />}
        {activeTab === 'roles' && <EmployerRolesTab employer={employer} roleBriefs={roleBriefs} />}
        {activeTab === 'contracts' && <EmployerContractsTab employer={employer} />}
        {activeTab === 'payments' && <EmployerPaymentsTab employer={employer} contracts={contracts} />}
        {activeTab === 'profile' && <EmployerProfileTab employer={employer} />}
      </main>
    </div>
  );
}

// ==========================================
// TAB COMPONENTS (Unchanged from your original code)
// ==========================================

function DiscoverTalentTab({ employer }: { employer: any }) {
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTalent, setSelectedTalent] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedTalent, setMatchedTalent] = useState<any>(null);
  const [matchedJob, setMatchedJob] = useState<any>(null);

  useEffect(() => { fetchDiscoverTalents(); }, [employer.id]);

  const fetchDiscoverTalents = async () => {
    try {
      const res = await fetch(`/api/employer/discover?employerId=${employer.id}`);
      const data = await res.json();
      setTalents(data.talents || []);
    } catch (error) { console.error('Failed to fetch discover talents:', error); } 
    finally { setLoading(false); }
  };

  const handleSwipeOnTalent = async (talentId: string, roleBriefId: string, action: string) => {
    try {
      const res = await fetch('/api/employer/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employerId: employer.id, talentId, roleBriefId, action }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.isMatch) {
          const talent = talents.find(t => t.talent.id === talentId);
          setMatchedTalent(talent?.talent);
          setMatchedJob({ id: roleBriefId, title: talent?.jobTitle });
          setShowMatchModal(true);
        }
        setTalents(prev => prev.filter(t => t.talent.id !== talentId));
      }
    } catch (error) { console.error('Failed to swipe on talent:', error); }
  };

  const handleViewTalent = (talent: any) => { setSelectedTalent(talent); setIsModalOpen(true); };
  const getMatchScoreColor = (score: number) => score >= 85 ? 'text-brand-ink bg-brand-soft border-brand-line' : score >= 70 ? 'text-ink bg-surface-subtle border-line' : 'text-ink-muted bg-surface-subtle border-line';

  if (loading) return <DashboardLoading label="Loading interested talent" />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div><h2 className="text-2xl font-display font-bold text-ink">Interested Talent</h2><p className="text-sm text-ink-muted mt-1">Talents who have swiped right on your roles. Swipe right on them to create a match!</p></div>
      {talents.length === 0 ? (
        <EmptyState icon={<Users className="h-5 w-5" />} title="No interested talent yet" description="No interested talent yet. Share your roles to get more visibility!" />
      ) : (
        <div className="grid gap-4">
          {talents.map((item: any) => (
            <div key={item.swipeId} className={cn(surfaceClass, 'p-5 sm:p-6 transition-[border-color,box-shadow] duration-200 hover:border-brand-line hover:shadow-md')}>
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                <div className="flex-shrink-0">{item.talent.profilePhoto ? <img src={item.talent.profilePhoto} alt={item.talent.fullName} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-brand-line" /> : <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-brand-soft text-brand-ink border border-brand-line flex items-center justify-center font-display font-bold text-2xl">{item.talent.fullName.charAt(0)}</div>}</div>
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <button onClick={() => handleViewTalent(item.talent)} className="text-lg sm:text-xl font-display font-semibold text-ink hover:text-brand-ink hover:underline flex items-center gap-2 group text-left transition-colors">{item.talent.fullName}<svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                        {item.isVerified && <Badge tone="success" className="gap-1"><CheckCircle2 className="w-3 h-3" />Verified</Badge>}
                      </div>
                      <p className="text-sm text-ink-muted">Interested in: <span className="font-medium text-brand-ink">{item.jobTitle}</span></p>
                      <p className="text-xs text-ink-subtle mt-1">{item.talent.availability && `${item.talent.availability} · `}{item.talent.hourlyRate && `${item.talent.hourlyRate}`}</p>
                    </div>
                    <div className={`px-4 py-2 rounded-control font-bold border ${getMatchScoreColor(item.scores.overallMatch)}`}><div className="text-2xl leading-none font-display tabular-nums">{item.scores.overallMatch}%</div><div className="text-xs font-medium mt-1">Match Score</div></div>
                  </div>
                  {item.talent.bio && <p className="text-sm text-ink-muted mb-3 line-clamp-2">{item.talent.bio}</p>}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2"><span className="text-xs font-medium text-ink-muted">Skills Match ({item.scores.skillsMatch}%)</span></div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.talent.matchedSkills.slice(0, 5).map((skill: string, idx: number) => (<Badge key={idx} tone="primary">{skill}</Badge>))}
                      {item.talent.skills.length > 5 && <Badge tone="neutral">+{item.talent.skills.length - 5} more</Badge>}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button onClick={() => handleSwipeOnTalent(item.talent.id, item.roleBriefId, 'LEFT')} variant="secondary" className="hover:border-danger-line hover:text-danger-ink hover:bg-danger-soft"><X className="w-4 h-4" />Pass</Button>
                    <Button onClick={() => handleSwipeOnTalent(item.talent.id, item.roleBriefId, 'RIGHT')} className="flex-1"><Heart className="w-4 h-4" />Review & Match</Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <TalentPreviewModal talent={selectedTalent} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onMatch={selectedTalent ? () => handleSwipeOnTalent(selectedTalent.id, selectedTalent.roleBriefId, 'RIGHT') : undefined} />
      {showMatchModal && matchedTalent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[overlay-in_200ms_ease-out]">
          <div className={cn(surfaceClass, 'rounded-surface shadow-2xl max-w-md w-full p-8 text-center border-brand-line animate-[dialog-in_300ms_var(--ease-out-soft)]')}>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand-ink border border-brand-line">
              <Heart className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-display font-bold text-ink mb-2">It&apos;s a Match!</h3>
            <p className="text-ink-muted mb-6 text-sm leading-6">You and <span className="font-semibold text-brand-ink">{matchedTalent.fullName}</span> are interested in each other for <span className="font-semibold text-ink">{matchedJob.title}</span>.</p>
            <div className="flex flex-col gap-3">
              <Link href={`/employer/messages?matchId=${matchedJob.id}&talentId=${matchedTalent.id}`}><Button className="w-full"><MessageSquare className="w-4 h-4" />Start Chatting Now</Button></Link>
              <Button variant="secondary" onClick={() => setShowMatchModal(false)} className="w-full">Close</Button>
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

  useEffect(() => { fetchMatches(); }, []);

  const fetchMatches = async () => {
    try {
      const res = await fetch(`/api/employer/matches?employerId=${employer.id}`);
      const data = await res.json();
      const matchesData = data.matches || [];
      setMatches(matchesData);
      const statuses: {[key: string]: boolean} = {};
      for (const match of matchesData) {
        const interviewRes = await fetch(`/api/interviews?userId=${employer.id}&userType=employer`);
        const interviewData = await interviewRes.json();
        statuses[match.id] = interviewData.interviews?.some((interview: any) => interview.matchId === match.id) || false;
      }
      setInterviewStatuses(statuses);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleViewTalent = (talent: any) => { setSelectedTalent(talent); setIsModalOpen(true); };
  const handleScheduleInterview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: selectedMatch.id, employerId: employer.id, talentId: selectedMatch.talent.id, roleBriefId: selectedMatch.roleBrief.id, date: formData.get('date'), time: formData.get('time'), timezone: formData.get('timezone'), duration: parseInt(formData.get('duration') as string), type: formData.get('type'), meetingLink: formData.get('meetingLink'), notes: formData.get('notes') }),
      });
      if (res.ok) { alert('Interview scheduled successfully!'); setIsScheduleModalOpen(false); fetchMatches(); } else { alert('Failed to schedule interview.'); }
    } catch (error) { console.error('Failed to schedule interview:', error); }
  };

  if (loading) return <DashboardLoading label="Loading matches" />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div><h2 className="text-2xl font-display font-bold text-ink">Your Matches</h2><p className="text-sm text-ink-muted mt-1">You and the talent have both swiped right. Start a conversation or schedule an interview!</p></div>
      {matches.length === 0 ? (
        <EmptyState icon={<Heart className="h-5 w-5" />} title="No matches yet" description="Keep swiping on the Discover tab to find your perfect candidate!" />
      ) : (
        <div className="grid gap-4">
          {matches.map((match: any) => (
            <div key={match.id} className={cn(surfaceClass, 'p-5 sm:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <button onClick={() => handleViewTalent(match.talent)} className="font-display font-semibold text-lg text-ink hover:text-brand-ink hover:underline text-left transition-colors flex items-center gap-2 group">{match.talent?.fullName || 'Talent'}<svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                  <button onClick={() => { setSelectedJob(match.roleBrief); setIsJobModalOpen(true); }} className="text-sm text-ink-muted mt-1 hover:text-brand-ink hover:underline flex items-center gap-1 text-left">Matched for: <span className="font-medium text-brand-ink">{match.roleBrief?.title || 'Untitled Role'}</span><svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                  <p className="text-xs text-ink-subtle mt-1">Matched {new Date(match.createdAt).toLocaleDateString()}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {match.talent?.skills?.slice(0, 3).map((skill: string, idx: number) => (<Badge key={idx} tone="primary">{skill}</Badge>))}
                    {match.talent?.hourlyRate && <Badge tone="neutral">{match.talent.hourlyRate}</Badge>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 w-full sm:w-auto">
                  <Link href={`/employer/messages?matchId=${match.id}`}><Button variant="secondary" className="w-full whitespace-nowrap"><MessageSquare className="w-4 h-4" />Message</Button></Link>
                  {interviewStatuses[match.id] ? (
                    <Link href="/employer/interviews"><Button variant="secondary" className="w-full whitespace-nowrap"><Calendar className="w-4 h-4" />Interview Stage</Button></Link>
                  ) : (
                    <Button onClick={() => { setSelectedMatch(match); setIsScheduleModalOpen(true); }} className="w-full whitespace-nowrap"><Calendar className="w-4 h-4" />Schedule Interview</Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <TalentPreviewModal talent={selectedTalent} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />
      {isScheduleModalOpen && selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[overlay-in_200ms_ease-out]">
          <div className={cn(surfaceClass, 'rounded-surface shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-[dialog-in_300ms_var(--ease-out-soft)]')}>
            <div className="p-6 border-b border-line"><h3 className="text-xl font-display font-semibold text-ink">Schedule Interview</h3><p className="text-sm text-ink-muted mt-1">with {selectedMatch.talent.fullName} for {selectedMatch.roleBrief.title}</p></div>
            <form onSubmit={handleScheduleInterview} className="p-6 space-y-4">
              <div><label className={labelClass}>Date</label><input type="date" name="date" required className={controlClass} /></div>
              <div><label className={labelClass}>Time</label><input type="time" name="time" required className={controlClass} /></div>
              <div><label className={labelClass}>Timezone</label><select name="timezone" required className={controlClass}><option value="Africa/Nairobi">EAT (Nairobi)</option><option value="Africa/Lagos">WAT (Lagos)</option><option value="Europe/London">GMT (London)</option><option value="America/New_York">EST (New York)</option></select></div>
              <div><label className={labelClass}>Duration (minutes)</label><select name="duration" required className={controlClass}><option value="30">30 minutes</option><option value="60">1 hour</option><option value="90">1.5 hours</option></select></div>
              <div><label className={labelClass}>Interview Type</label><select name="type" required className={controlClass}><option value="GOOGLE_MEET">Google Meet</option><option value="ZOOM">Zoom</option><option value="MICROSOFT_TEAMS">Microsoft Teams</option><option value="PHONE">Phone Call</option></select></div>
              <div><label className={labelClass}>Meeting Link</label><input type="url" name="meetingLink" placeholder="https://..." className={controlClass} /></div>
              <div><label className={labelClass}>Notes & Preparation</label><textarea name="notes" rows={3} className={controlClass} placeholder="What should the candidate prepare?" /></div>
              <div className="flex gap-3 pt-4"><Button type="button" variant="secondary" onClick={() => setIsScheduleModalOpen(false)} className="flex-1">Cancel</Button><Button type="submit" className="flex-1">Schedule Interview</Button></div>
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

  useEffect(() => { fetchInterviews(); }, []);
  const fetchInterviews = async () => {
    try {
      const res = await fetch(`/api/interviews?userId=${employer.id}&userType=employer`);
      const data = await res.json();
      setInterviews(data.interviews || []);
    } catch (error) { console.error('Failed to fetch interviews:', error); } finally { setLoading(false); }
  };
  const updateInterviewStatus = async (interviewId: string, status: string, notes?: string) => {
    try {
      await fetch(`/api/interviews`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: interviewId, status, ...(notes && { notes }) }) });
      fetchInterviews();
    } catch (error) { console.error('Failed to update interview status:', error); }
  };
  const handleNotSelected = async (interview: any) => {
    if (!confirm(`Are you sure you want to mark ${interview.match.talent.fullName} as "Not Selected"?`)) return;
    const reason = prompt("Please provide a brief reason (optional):");
    const finalNotes = interview.notes ? `${interview.notes}\n\n[Not Selected]: ${reason || 'No reason provided'}` : `[Not Selected]: ${reason || 'No reason provided'}`;
    await updateInterviewStatus(interview.id, 'NOT_SELECTED', finalNotes);
  };
  const handleSaveNotes = async (interviewId: string) => {
    const currentInterview = interviews.find(i => i.id === interviewId);
    await updateInterviewStatus(interviewId, currentInterview?.status || 'SCHEDULED', notesText);
    setEditingNotesId(null);
    setNotesText('');
  };
  const handleViewJob = (job: any) => { setSelectedJob(job); setIsJobModalOpen(true); };

  if (loading) return <DashboardLoading label="Loading interviews" />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div><h2 className="text-2xl font-display font-bold text-ink">Interviews</h2><p className="text-sm text-ink-muted mt-1">Manage upcoming and past interviews with candidates.</p></div>
      {interviews.length === 0 ? (
        <EmptyState icon={<Calendar className="h-5 w-5" />} title="No interviews scheduled" description="Schedule an interview from your Matches tab to get started." />
      ) : (
        <div className="grid gap-4">
          {interviews.map((interview: any) => (
            <div key={interview.id} className={cn(surfaceClass, 'p-5 sm:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-1 min-w-0 w-full">
                  <button onClick={() => handleViewJob(interview.roleBrief)} className="text-lg font-display font-semibold text-brand-ink hover:underline flex items-center gap-2 mb-2 text-left">{interview.roleBrief?.title || 'Interview'}<svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                  <p className="text-sm text-ink-muted mb-3">with {interview.match?.talent?.fullName || 'Candidate'}</p>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-ink"><Calendar className="w-4 h-4 text-brand-ink shrink-0" /><span>{new Date(interview.date).toLocaleDateString()} at {interview.time} ({interview.timezone})</span></div>
                    <div className="flex items-center gap-2 text-sm text-ink"><Clock className="w-4 h-4 text-brand-ink shrink-0" /><span>{interview.duration} minutes</span></div>
                    {interview.meetingLink && (<div className="flex items-center gap-2 text-sm"><Link2 className="w-4 h-4 text-brand-ink shrink-0" /><a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-brand-ink hover:underline">Join Meeting</a></div>)}
                  </div>
                  {editingNotesId === interview.id ? (
                    <div className="mb-4"><textarea value={notesText} onChange={(e) => setNotesText(e.target.value)} placeholder="Add notes (visible to talent)..." className={cn(controlClass, 'mb-2')} rows={3} /><div className="flex gap-2"><Button className="min-h-[36px] px-3 py-1.5 text-xs" onClick={() => handleSaveNotes(interview.id)}>Save Notes</Button><Button className="min-h-[36px] px-3 py-1.5 text-xs" variant="secondary" onClick={() => { setEditingNotesId(null); setNotesText(''); }}>Cancel</Button></div></div>
                  ) : interview.notes && (
                    <div className="mb-4 p-4 bg-brand-soft rounded-panel border border-brand-line"><p className="text-sm font-medium text-brand-ink flex items-center gap-2">Interview Notes:</p><p className="text-sm text-brand-ink/90 mt-1 whitespace-pre-wrap">{interview.notes}</p></div>
                  )}
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start w-full sm:w-auto gap-3">
                  <Badge tone={statusTone(interview.status)}>{interview.status.replace('_', ' ')}</Badge>
                  <div className="flex flex-col gap-2 w-full sm:w-40">
                    {(interview.status === 'SCHEDULED' || interview.status === 'CONFIRMED') && (<Button className="min-h-[36px] px-3 py-1.5 text-xs" variant="secondary" onClick={() => { setNotesText(interview.notes || ''); setEditingNotesId(interview.id); }}>Add Notes</Button>)}
                    {interview.status === 'COMPLETED' && (<Link href={`/employer/contracts/new?interviewId=${interview.id}&talentId=${interview.match.talent.id}&roleBriefId=${interview.roleBrief.id}`}><Button className="min-h-[36px] px-3 py-1.5 text-xs w-full">Hire & Contract</Button></Link>)}
                    {interview.status === 'COMPLETED' && (<Button className="min-h-[36px] px-3 py-1.5 text-xs w-full border-danger-line text-danger-ink hover:bg-danger-soft" variant="secondary" onClick={() => handleNotSelected(interview)}>Not Selected</Button>)}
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
      <EmptyState
        icon={<MessageSquare className="h-5 w-5" />}
        title="Messages"
        description="Real-time chat interface with matched candidates will be rendered here."
        className="py-16"
      />
    </motion.div>
  );
}

function EmployerRolesTab({ employer, roleBriefs }: { employer: any; roleBriefs: any[] }) {
  const [shareJob, setShareJob] = useState<any>(null);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-display font-bold text-ink">Role Briefs</h2>
        <Link href="/employer/roles/new"><Button><Plus className="w-4 h-4" />Create Role</Button></Link>
      </div>
      {roleBriefs.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-5 w-5" />}
          title="No roles created yet"
          description="Create your first role brief to start matching with verified international talent."
          action={<Link href="/employer/roles/new"><Button>Create Your First Role</Button></Link>}
        />
      ) : (
        <div className="grid gap-4">
          {roleBriefs.map((role: any, idx: number) => (
            <Reveal key={role.id} delay={Math.min(idx, 3) * 60}>
              <div className={cn(surfaceClass, 'p-5 sm:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-display font-semibold text-ink">{role.title}</h3>
                      <Badge tone={statusTone(role.status)}>{role.status}</Badge>
                    </div>
                    <p className="text-sm text-ink-muted mt-1">{role.country} • {role.employmentType}</p>
                    <p className="text-sm text-ink-muted mt-2 line-clamp-2">{role.description}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {role.skills.map((skill: string, idx: number) => (<Badge key={idx} tone="primary">{skill}</Badge>))}
                    </div>
                  </div>
                  <div className="sm:text-right flex sm:flex-col flex-wrap items-center sm:items-end gap-2 sm:gap-1 w-full sm:w-auto pt-3 sm:pt-0 border-t border-line sm:border-0">
                    <p className="text-lg font-display font-bold text-ink tabular-nums">${Number(role.salaryMin).toLocaleString()} - ${Number(role.salaryMax).toLocaleString()}</p>
                    <p className="text-sm text-ink-subtle mr-auto sm:mr-0">{role.currency}</p>
                    <Button variant="ghost" onClick={() => setShareJob(role)} className="min-h-[36px] px-3 py-1.5 text-xs text-brand-ink hover:text-brand-deep sm:mt-2"><Share2 className="w-4 h-4" />Share</Button>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
      <ShareJobModal job={shareJob} isOpen={!!shareJob} onClose={() => setShareJob(null)} />
    </div>
  );
}

function EmployerContractsTab({ employer }: { employer: any }) {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [fundingId, setFundingId] = useState<string | null>(null);
  const [fundingError, setFundingError] = useState<string | null>(null);

  useEffect(() => { if (employer?.id) fetchContracts(); }, [employer?.id]);

  const fetchContracts = async () => {
    try {
      const res = await fetch(`/api/contracts?userId=${employer.id}&userType=employer&status=ALL`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch (error) { console.error('Failed to fetch employer contracts:', error); } finally { setLoading(false); }
  };

  const handleFundContract = async (contractId: string, amount: number) => {
    setFundingId(contractId);
    setFundingError(null);
    try {
      const res = await fetch('/api/payments/initialize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contractId, provider: 'flutterwave' }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize payment');
      window.location.href = data.authorizationUrl;
    } catch (error: any) {
      console.error('Funding error:', error);
      setFundingError(error.message || 'Failed to initiate payment. Please try again.');
      setFundingId(null);
      setTimeout(() => setFundingError(null), 4000);
    }
  };

  if (loading) return <DashboardLoading label="Loading contracts" />;

  const filteredContracts = activeFilter === 'ALL' ? contracts : contracts.filter(c => c.status === activeFilter || (activeFilter === 'PENDING' && (c.status === 'PENDING_ACCEPTANCE' || c.status === 'CHANGES_REQUESTED')));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-display font-bold text-ink">Employment Contracts</h2>
        <SlidingTabs
          label="Contract status filter"
          variant="solid"
          value={activeFilter}
          onChange={setActiveFilter}
          items={[{ id: 'ALL', label: 'All' }, { id: 'PENDING', label: 'Pending' }, { id: 'ACTIVE', label: 'Active' }, { id: 'COMPLETED', label: 'Completed' }]}
        />
      </div>
      {filteredContracts.length === 0 ? (
        <EmptyState icon={<FileText className="h-5 w-5" />} title="No contracts found" description="No contracts found in this category." />
      ) : (
        <div className="grid gap-4">
          {filteredContracts.map((contract: any) => {
            const total = contract.deliverables?.length || 0;
            const approved = contract.deliverables?.filter((d: any) => d.status === 'APPROVED').length || 0;
            const progress = total > 0 ? Math.round((approved / total) * 100) : 0;
            const totalValue = contract.totalValue || contract.deliverables?.reduce((sum: number, d: any) => sum + (d.paymentAmount || 0), 0) || 0;
            const isFunded = contract.fundingStatus === 'FUNDED';
            return (
              <div key={contract.id} className={cn(surfaceClass, 'p-5 sm:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge tone={statusTone(contract.status)}>{contract.status.replace('_', ' ')}</Badge>
                      <Badge tone={isFunded ? 'success' : contract.fundingStatus === 'FUNDING_PENDING' ? 'warning' : 'neutral'}>{contract.fundingStatus?.replace('_', ' ') || 'UNFUNDED'}</Badge>
                      <span className="text-xs text-ink-subtle">{new Date(contract.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-lg font-display font-semibold text-ink">{contract.roleBrief?.title || 'Contract'}</h3>
                    <p className="text-ink-muted text-sm">{contract.talent?.fullName || 'Talent Name'}</p>
                    <p className="text-sm text-ink-muted mt-1">Start: {new Date(contract.startDate).toLocaleDateString()}</p>
                    <div className="mt-2 flex items-center gap-4">
                      <div className="text-sm"><span className="text-ink-muted">Value: </span><span className="font-bold text-ink tabular-nums">${totalValue.toLocaleString()} {contract.currency}</span></div>
                    </div>
                    {contract.status === 'ACTIVE' && (
                      <div className="mt-4 w-full max-w-xs">
                        <ProgressBar value={progress} label={`Progress (${approved}/${total} Deliverables)`} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 w-full md:w-auto md:min-w-[200px] relative">
                    {fundingError && fundingId === contract.id && (<div className="absolute -top-10 left-0 right-0 bg-danger-soft text-danger-ink border border-danger-line text-xs py-2 px-3 rounded-control shadow-lg z-10 text-center">{fundingError}</div>)}
                    {!isFunded && contract.status !== 'DRAFT' && (
                      <Button onClick={() => handleFundContract(contract.id, totalValue)} disabled={fundingId === contract.id} loading={fundingId === contract.id} className="w-full">
                        {fundingId === contract.id ? 'Processing...' : `Fund Contract ($${totalValue})`}
                      </Button>
                    )}
                    <Button onClick={() => router.push(`/employer/contracts/${contract.id}`)} variant="secondary" className="w-full">Manage Contract</Button>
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

// ✅ Added 'contracts' to the props
function EmployerPaymentsTab({ employer, contracts }: { employer: any; contracts: any[] }) {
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
        fetch(`/api/payments?employerId=${employer.id}`),
        fetch(`/api/payouts?employerId=${employer.id}`)
      ]);
      
      const paymentsData = await paymentsRes.json();
      const payoutsData = await payoutsRes.json();
      
      const paymentsList = paymentsData.payments || [];
      const payoutsList = payoutsData.payouts || [];
      
      setPayments(paymentsList);
      setPayouts(payoutsList);
      
      const completedPayments = paymentsList.filter((p: any) => p.status === 'COMPLETED');
      const pendingPayments = paymentsList.filter((p: any) => p.status === 'PENDING' || p.status === 'PROCESSING');
      const processingPayouts = payoutsList.filter((p: any) => p.status === 'PROCESSING' || p.status === 'PENDING');
      
      const totalSpent = completedPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
      
      setStats({
        totalSpent,
        // ✅ Safely calculate active contracts from the passed prop
        activeContracts: contracts ? contracts.filter((c: any) => c.status === 'ACTIVE').length : 0,
        pendingPayments: pendingPayments.length + processingPayouts.length,
        completedPayments: completedPayments.length
      });
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  if (employer?.id) {
    fetchPayments();
  }
}, [employer?.id]);

  if (loading) return <DashboardLoading label="Loading payments" />;

  const safeStats = { totalSpent: stats.totalSpent || 0, activeContracts: stats.activeContracts || 0, pendingPayments: stats.pendingPayments || 0, completedPayments: stats.completedPayments || 0 };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div><h2 className="text-2xl font-display font-bold text-ink">Payments &amp; Billing</h2><p className="text-sm text-ink-muted mt-1">Track your contract funding and payment history</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Spent', value: `$${safeStats.totalSpent.toLocaleString()}`, tone: 'text-ink' },
          { label: 'Active Contracts', value: safeStats.activeContracts, tone: 'text-ink' },
          { label: 'Pending Payments', value: safeStats.pendingPayments, tone: 'text-warning-ink' },
          { label: 'Completed', value: safeStats.completedPayments, tone: 'text-success-ink' },
        ].map((card, index) => (
          <Reveal key={card.label} delay={index * 60} className="h-full">
            <div className={cn(surfaceClass, 'h-full p-6')}>
              <p className="text-sm font-medium text-ink-muted">{card.label}</p>
              <p className={`text-3xl font-display font-bold mt-2 tabular-nums ${card.tone}`}>{card.value}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={120}>
        <div className={cn(surfaceClass, 'overflow-hidden')}>
          <div className="p-6 border-b border-line"><h3 className="text-lg font-display font-semibold text-ink">Payment History</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle text-ink-subtle">
                <tr><th className="px-6 py-4 font-medium">Date</th><th className="px-6 py-4 font-medium">Contract</th><th className="px-6 py-4 font-medium">Amount</th><th className="px-6 py-4 font-medium">Status</th><th className="px-6 py-4 font-medium">Provider</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.length === 0 ? (<tr><td colSpan={5} className="px-6 py-12 text-center text-ink-muted">No payments yet. Fund your first contract to get started.</td></tr>) : (
                  payments.map((payment: any) => (
                    <tr key={payment.id} className="hover:bg-surface-subtle transition-colors">
                      <td className="px-6 py-4 text-ink">{new Date(payment.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-ink">{payment.contract?.title || 'Contract'}</td>
                      <td className="px-6 py-4 font-semibold text-ink tabular-nums">${payment.amount ? payment.amount.toLocaleString() : '0'} {payment.currency || 'USD'}</td>
                      <td className="px-6 py-4"><Badge tone={statusTone(payment.status)}>{payment.status}</Badge></td>
                      <td className="px-6 py-4 text-ink-muted">{payment.provider || 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>
      <Reveal delay={180}>
        <div className={cn(surfaceClass, 'overflow-hidden')}>
          <div className="p-6 border-b border-line"><h3 className="text-lg font-display font-semibold text-ink">Recent Talent Payouts</h3></div>
          <div className="divide-y divide-line">
            {payouts.length > 0 ? (payouts.slice(0, 5).map((payout: any) => (
              <div key={payout.id} className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 hover:bg-surface-subtle transition-colors">
                <div><p className="font-medium text-ink">{payout.contract?.roleBrief?.title || 'Contract Payout'}</p><p className="text-sm text-ink-subtle">{payout.contract?.talent?.fullName || 'Talent'} • {new Date(payout.createdAt).toLocaleDateString()}</p></div>
                <div className="text-right flex items-center gap-3"><p className="font-bold text-ink tabular-nums">-{payout.currency} {payout.amount.toLocaleString()}</p><Badge tone={statusTone(payout.status)}>{payout.status}</Badge></div>
              </div>
            ))) : (<div className="p-6 text-center text-ink-muted">No payouts have been released yet.</div>)}
          </div>
        </div>
      </Reveal>
    </motion.div>
  );
}

function EmployerProfileTab({ employer }: { employer: any }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h2 className="text-2xl font-display font-bold text-ink">Company Profile</h2><p className="text-sm text-ink-muted mt-1">Manage your company details and verification status.</p></div>
        <Link href="/employer/profile/edit"><Button><Edit3 className="w-4 h-4" />Edit Profile</Button></Link>
      </div>
      <Reveal>
        <div className={cn(surfaceClass, 'overflow-hidden')}>
          <div className="bg-gradient-to-r from-brand-strong to-brand-deep h-32 relative">
            <div className="absolute -bottom-10 left-6 sm:left-8"><div className="w-20 h-20 rounded-panel bg-surface border-4 border-surface flex items-center justify-center text-3xl font-display font-bold text-brand-ink shadow-lg">{employer.companyName?.charAt(0).toUpperCase() || 'C'}</div></div>
            <div className="absolute top-4 right-4">
              <Badge tone={employer.isVerified ? 'success' : 'warning'} className="gap-1.5 shadow-sm">
                {employer.isVerified ? (<><CheckCircle2 className="w-3.5 h-3.5" /> Verified</>) : (<><Clock className="w-3.5 h-3.5" /> Pending Verification</>)}
              </Badge>
            </div>
          </div>
          <div className="pt-12 pb-8 px-6 sm:px-8">
            <h3 className="text-2xl font-display font-bold text-ink mb-1">{employer.companyName}</h3>
            <p className="text-ink-muted mb-8 flex items-center gap-2 text-sm">{employer.industry || 'Industry not specified'} <span className="text-ink-subtle">•</span> {employer.companySize || 'Company size not specified'}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              <div className="space-y-6">
                <h4 className="text-xs font-semibold text-ink-subtle uppercase tracking-[0.06em] flex items-center gap-2"><Building2 className="w-4 h-4 text-brand-ink" />Company Details</h4>
                <div className="space-y-5">
                  <div><p className="text-xs text-ink-subtle mb-1">Country / Region</p><p className="text-sm font-medium text-ink flex items-center gap-2"><Globe className="w-4 h-4 text-ink-subtle" />{employer.country || 'Not specified'}</p></div>
                  <div><p className="text-xs text-ink-subtle mb-1">Company Website</p>{employer.website ? (<a href={employer.website} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-brand-ink hover:underline flex items-center gap-2"><Link2 className="w-4 h-4" />{employer.website}</a>) : (<p className="text-sm text-ink-subtle italic">Not specified</p>)}</div>
                  <div><p className="text-xs text-ink-subtle mb-1">Tax ID / Registration</p><p className="text-sm font-medium text-ink">{employer.taxId || 'Not provided'}</p></div>
                </div>
              </div>
              <div className="space-y-6">
                <h4 className="text-xs font-semibold text-ink-subtle uppercase tracking-[0.06em] flex items-center gap-2"><CreditCard className="w-4 h-4 text-brand-ink" />Billing &amp; Contact</h4>
                <div className="space-y-5">
                  <div><p className="text-xs text-ink-subtle mb-1">Billing Email</p><p className="text-sm font-medium text-ink">{employer.billingEmail || 'Not specified'}</p></div>
                  <div><p className="text-xs text-ink-subtle mb-1">Billing Address</p><p className="text-sm font-medium text-ink">{employer.billingAddress || 'Not specified'}</p></div>
                  <div><p className="text-xs text-ink-subtle mb-1">Payment Method</p><p className="text-sm font-medium text-ink capitalize">{employer.paymentMethod ? employer.paymentMethod.replace('_', ' ') : 'None added'}</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </motion.div>
  );
}

export default function EmployerDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-page">
        <FourDotLoader label="Loading dashboard" />
      </div>
    }>
      <EmployerDashboardContent />
    </Suspense>
  );
}