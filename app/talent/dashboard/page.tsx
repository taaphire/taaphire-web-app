'use client';

import { countries } from '@/components/ui/country-code-select';
import { useEffect, useState, Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ProfileLevelBadge } from '@/components/talent/ProfileLevelBadge';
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
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Heart,
  Layers,
  Link2,
  Mail,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { getUserSession } from '@/lib/auth';
import { Logo } from '@/components/shared/Logo';
import { SwipeCard } from '@/components/shared/SwipeCard'; 
import { ShareProfileButton } from '@/components/talent/ShareProfileButton';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal'; 
import FloatingAIChat from '@/components/talent/FloatingAIChat';

interface TalentProfile {
  id: string;
  fullName: string;
  email: string;
  countryCode: string; 
  country: string; 
  phone: string; 
  profileLevel: string;
  completionPercentage: number;
  isVerified: boolean;
  verificationStatus: string;
  idVerificationStatus?: string;
  livenessVerificationStatus?: string;
  trustScore: number;
  idVerificationScore: number;
  workHistoryScore: number;
  skills: string[];
  projects: any[];
  aiMatchScore?: number;
  profilePhoto?: string;
  bio?: string;
  experience: string;    
  seniorityLevel?: string;
  hourlyRate?: string;
  availability?: string;
  linkedinUrl?: string;
  dribbbleUrl?: string;
  portfolioUrl: string;
  activeApplications?: number;
  user?: {
    username: string;
    email?: string;
  };
}

const BANK_CONFIGS = {
  NG: { country: 'Nigeria', countryCode: 'NG', currency: 'NGN', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  KE: { country: 'Kenya', countryCode: 'KE', currency: 'KES', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  GH: { country: 'Ghana', countryCode: 'GH', currency: 'GHS', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  ZA: { country: 'South Africa', countryCode: 'ZA', currency: 'ZAR', requiresSwift: false, requiresBranchCode: true, requiresBankCode: true, provider: 'flutterwave' },
};

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'discover', label: 'Jobs', hasAnimation: true },
  { id: 'matches', label: 'Matches' },
  { id: 'messages', label: 'Messages' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'contracts', label: 'Contracts' },
  { id: 'payments', label: 'Payments' },
  { id: 'profile', label: 'Profile' }
];

function TalentDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<TalentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    checkAuthAndLoadProfile();
  }, []);

  useEffect(() => {
    if (showMobileMenu) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showMobileMenu]);

  // Find this existing useEffect (or add it if missing):
    useEffect(() => {
      const tabParam = searchParams.get('tab');
      if (tabParam && TABS.some(t => t.id === tabParam)) {
        setActiveTab(tabParam);
        // ✅ Refetch profile when switching to Profile tab
        if (tabParam === 'profile' && profile?.email) {
          fetchProfile(profile.email);
        }
      }
    }, [searchParams]);
  const checkAuthAndLoadProfile = async () => {
    const session = getUserSession();
    const storedEmail = typeof window !== 'undefined' ? localStorage.getItem('taaphire_user_email') : null;

    const userEmail = session?.email || storedEmail;

    if (!userEmail) {
      router.push('/auth/login');
      return;
    }

    await fetchProfile(userEmail);
  };

  const fetchProfile = async (email: string) => {
    try {
      setError(null);
      const response = await fetch(`/api/talent/profile?email=${encodeURIComponent(email)}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 404) {
          router.push('/talent/signup');
        } else {
          setError(errorData.error || 'Failed to load profile');
        }
        return;
      }

      const data = await response.json();
      
      if (data.user && !data.user.isVerified) {
         localStorage.clear();
         router.push('/auth/login?error=Please verify your email first');
         return;
      }

      setProfile(data);
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('taaphire_user_email', data.email);
        if (data.id) {
          localStorage.setItem('taaphire_profile_id', data.id);
        }
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    setTimeout(() => {
      router.push('/auth/login');
    }, 500);
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setShowMobileMenu(false);
  };

  const isFullyVerified = profile?.isVerified === true || profile?.verificationStatus === 'APPROVED';

  if (isLoggingOut) {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-page flex items-center justify-center"
      >
        <FourDotLoader label="Signing out..." />
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <FourDotLoader label="Loading your dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center px-4">
        <div className={cn(surfaceClass, 'text-center p-6 max-w-md w-full')}>
          <div className="bg-danger-soft border border-danger-line rounded-panel p-4 mb-4">
            <p className="text-danger-ink font-medium text-sm">{error}</p>
          </div>
          <div className="flex gap-4 justify-center">
            <button onClick={() => window.location.reload()} className="text-brand-ink hover:underline font-medium text-sm">Try Again</button>
            <Link href="/talent/signup" className="text-brand-ink hover:underline font-medium text-sm">Go to Signup</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center px-4">
        <div className={cn(surfaceClass, 'text-center p-8 max-w-sm w-full')}>
          <p className="text-ink-muted mb-5">No profile found</p>
          <Link href="/talent/signup" className="text-brand-ink hover:underline font-semibold">Complete Signup</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-ink transition-colors duration-200">
      {/* Header */}
      <header className="bg-surface border-b border-line sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-4 flex-shrink-0 min-w-0">
              <Link href="/" className="flex items-center group shrink-0" aria-label="TaapHire home">
                <Logo size="sm" />
              </Link>
              <Link href="/" className="hidden xl:flex items-center gap-2 text-sm font-semibold text-brand-ink hover:text-brand-deep transition-colors group">
                <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Website
              </Link>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {isFullyVerified ? (
                <Badge tone="success" className="hidden sm:inline-flex gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </Badge>
              ) : (
                <div className="hidden sm:block">
                  <ProfileLevelBadge level={profile.profileLevel} size="sm" />
                </div>
              )}
              
              <div className="hidden lg:block">
                <ShareProfileButton talentId={profile.id} fullName={profile.fullName || 'Talent'} />
              </div>

              <div className="hidden md:block">
                <ThemeSwitch />
              </div>

              <div className="flex items-center gap-2 pl-2 border-l border-line">
                <div className="text-right hidden xl:block">
                  <p className="text-xs font-semibold text-ink truncate max-w-[110px]">{profile.fullName || 'Talent'}</p>
                  <p className="text-[10px] text-ink-subtle truncate max-w-[110px]">{profile.email}</p>
                </div>
                {profile.profilePhoto ? (
                  <img src={profile.profilePhoto} alt="Profile" className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-brand-line" />
                ) : (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-brand-soft text-brand-ink border border-brand-line flex items-center justify-center font-bold text-sm">
                    {profile.fullName?.charAt(0) || 'T'}
                  </div>
                )}
              </div>

              <button 
                onClick={handleLogout}
                className="flex items-center justify-center h-10 w-10 rounded-control border border-line bg-surface text-ink-muted hover:bg-danger-soft hover:text-danger-ink hover:border-danger-line transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Toggle Button */}
      <div className="lg:hidden bg-surface border-b border-line px-3 py-2 flex items-center gap-2">
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="flex-1 flex items-center justify-between px-4 py-2.5 rounded-control bg-surface-subtle hover:bg-line/40 transition-colors border border-line"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-control bg-brand-soft flex items-center justify-center">
              <svg className="w-4 h-4 text-brand-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </div>
            <span className="font-semibold text-ink text-sm capitalize">
              {TABS.find(t => t.id === activeTab)?.label || 'Menu'}
            </span>
          </div>
          <svg 
            className={`w-5 h-5 text-ink-subtle transition-transform duration-200 ${showMobileMenu ? 'rotate-180' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <div className="md:hidden">
          <ThemeSwitch />
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-surface border-b border-line overflow-hidden z-30 relative"
          >
            <nav className="px-3 py-3 grid grid-cols-2 gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative flex items-center justify-center gap-2 px-4 py-3 rounded-control font-medium text-sm transition-colors border ${
                    activeTab === tab.id
                      ? 'bg-brand-strong border-brand-strong text-white shadow-sm'
                      : 'bg-surface-subtle border-line text-ink-muted hover:text-ink hover:border-line-strong'
                  }`}
                >
                  {tab.label}
                  {tab.hasAnimation && (
                    <span className={`h-2 w-2 rounded-full ${activeTab === tab.id ? 'bg-white' : 'bg-accent'}`} aria-hidden="true" />
                  )}
                </button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Navigation Tabs */}
      <div className="hidden lg:block bg-surface border-b border-line sticky top-[73px] z-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <SlidingTabs
            label="Talent dashboard sections"
            value={activeTab}
            onChange={setActiveTab}
            className="py-2.5"
            items={TABS.map((tab) => ({ id: tab.id, label: tab.label, dot: tab.hasAnimation }))}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 md:py-8 pb-32 md:pb-8">
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
              <Reveal delay={0} className="h-full">
                <div className={cn(surfaceClass, 'h-full p-5')}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-ink-muted">Profile Completion</p>
                    <div className="w-10 h-10 bg-brand-soft rounded-full flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-brand-ink" />
                    </div>
                  </div>
                  <ProgressBar value={profile.completionPercentage} label="Completion progress" />
                </div>
              </Reveal>

              <Reveal delay={60} className="h-full">
                <div className={cn(surfaceClass, 'h-full p-5')}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium text-ink-muted">Trust Score</p>
                      <p className="text-2xl md:text-3xl font-display font-bold text-ink mt-1 tabular-nums">{profile.trustScore}/100</p>
                    </div>
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-accent-soft rounded-full flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5 md:w-6 md:h-6 text-accent-ink" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-ink-muted">
                      <span>Identity Verification</span>
                      <span className="tabular-nums">{profile.idVerificationScore || 0}/50</span>
                    </div>
                    <div className="w-full bg-surface-subtle rounded-full h-1.5 overflow-hidden">
                      <div className="bg-accent h-1.5 rounded-full transition-all duration-500" style={{ width: `${(profile.idVerificationScore || 0) * 2}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-ink-muted pt-1">
                      <span>Work History &amp; Reliability</span>
                      <span className="tabular-nums">{profile.workHistoryScore || 0}/50</span>
                    </div>
                    <div className="w-full bg-surface-subtle rounded-full h-1.5 overflow-hidden">
                      <div className="bg-brand-strong h-1.5 rounded-full transition-all duration-500" style={{ width: `${(profile.workHistoryScore || 0) * 2}%` }} />
                    </div>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={120} className="h-full">
                <div className={cn(surfaceClass, 'h-full p-5 flex flex-col justify-between')}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-ink-muted">Active Applications</p>
                      <p className="text-2xl md:text-3xl font-display font-bold text-ink mt-1 tabular-nums">
                        {/* You'll need to fetch this from your API */}
                        {profile.activeApplications || 0}
                      </p>
                    </div>
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-soft rounded-full flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5 md:w-6 md:h-6 text-brand-ink" />
                    </div>
                  </div>
                  <p className="text-xs text-ink-subtle mt-4">Jobs applied to this month</p>
                </div>
              </Reveal>

              <Reveal delay={180} className="h-full">
                <div className={cn(surfaceClass, 'h-full p-5 flex flex-col justify-between')}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-ink-muted">Portfolio Projects</p>
                      <p className="text-2xl md:text-3xl font-display font-bold text-ink mt-1 tabular-nums">{profile.projects?.length || 0}</p>
                    </div>
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-surface-subtle border border-line rounded-full flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5 md:w-6 md:h-6 text-brand-ink" />
                    </div>
                  </div>
                  <Link href="/talent/profile" className="text-xs text-brand-ink hover:underline mt-4 inline-block font-semibold">Manage projects →</Link>
                </div>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <div className="relative overflow-hidden bg-gradient-to-r from-brand-strong to-brand-deep rounded-surface p-5 md:p-8 text-white shadow-lg">
                <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
                <div className="relative">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium mb-3">
                    <Sparkles className="h-3.5 w-3.5" /> International careers, simplified
                  </div>
                  <h2 className="text-lg md:text-2xl font-display font-bold mb-2 md:mb-3">Ready to start your international journey?</h2>
                  <p className="text-white/90 mb-5 md:mb-6 max-w-2xl text-sm md:text-base">
                    Complete your profile verification to unlock access to verified job opportunities, compliant EOR contracts, and multi-currency payouts.
                  </p>
                  <div className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-4">
                    <Link href="/talent/profile" className="w-full sm:w-auto">
                      <Button variant="secondary" className="w-full sm:w-auto font-semibold px-6">Complete Verification</Button>
                    </Link>
                    <Button variant="ghost" className="w-full sm:w-auto text-white hover:bg-white/15 hover:text-white font-semibold px-6" onClick={() => setActiveTab('discover')}>Browse Jobs</Button>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <Reveal delay={150} className="h-full">
                <div className={cn(surfaceClass, 'h-full p-5 md:p-6')}>
                  <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Next Steps</h3>
                  <div className="space-y-3">
                    {profile.verificationStatus !== 'APPROVED' && (
                      <div className="flex items-start gap-3 p-3.5 bg-warning-soft rounded-item border border-warning-line">
                        <ShieldCheck className="w-5 h-5 text-warning-ink mt-0.5 shrink-0" />
                        <div>
                          <p className="font-medium text-ink text-sm">Get Verified</p>
                          <p className="text-xs text-ink-muted mt-1">Upload Government ID + Liveness check to earn 50 Trust Points</p>
                        </div>
                      </div>
                    )}
                    {profile.completionPercentage < 100 && (
                      <div className="flex items-start gap-3 p-3.5 bg-brand-soft rounded-item border border-brand-line">
                        <TrendingUp className="w-5 h-5 text-brand-ink mt-0.5 shrink-0" />
                        <div>
                          <p className="font-medium text-ink text-sm">Complete Profile</p>
                          <p className="text-xs text-ink-muted mt-1">Add bio and projects to increase visibility</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-3 p-3.5 bg-brand-soft rounded-item border border-brand-line">
                      <Wallet className="w-5 h-5 text-brand-ink mt-0.5 shrink-0" />
                      <div>
                        <p className="font-medium text-ink text-sm">Set Up Payout</p>
                        <p className="text-xs text-ink-muted mt-1">Configure your multi-currency account for seamless pay</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={210} className="h-full">
                <div className={cn(surfaceClass, 'h-full p-5 md:p-6')}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink">Your Skills</h3>
                    <Link href="/talent/profile" className="text-xs text-brand-ink hover:underline font-semibold">Edit</Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <Badge key={index} tone="primary" className="px-3 py-1 text-xs md:text-sm">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-ink-subtle italic">No skills added yet</p>
                    )}
                  </div>
                </div>
              </Reveal>
            </div>
          </motion.div>
        )}

        {activeTab === 'discover' && <DiscoverTab profile={profile} />}
        {activeTab === 'matches' && <MatchesTab profile={profile} />}
        {activeTab === 'messages' && <MessagesTab profile={profile} />}
        {activeTab === 'interviews' && <InterviewsTab profile={profile} />}
        {activeTab === 'contracts' && <ContractsTab profile={profile} />}
        {activeTab === 'payments' && <TalentPaymentsTab profile={profile} />}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-display font-bold text-ink">Profile Details</h2>
                <p className="text-sm text-ink-muted mt-1">Review how employers see your international profile.</p>
              </div>
              <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                <ShareProfileButton talentId={profile.id} fullName={profile.fullName || 'Talent'} />
                <Link href="/talent/profile" className="flex-1 sm:flex-none">
                  <Button className="w-full sm:w-auto">
                    <Edit3 className="w-4 h-4" />
                    Edit Full Profile
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <div className="md:col-span-2 space-y-4 md:space-y-6">
                
                <Reveal delay={0}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Account Information</h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Username</p>
                        <p className="font-semibold text-ink">@{profile.user?.username || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Email Address</p>
                        <p className="font-semibold text-ink flex items-center gap-2 mt-0.5">
                          <Mail className="w-4 h-4 text-brand-ink" />
                          {profile.email || 'Not set'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Password</p>
                        <div className="flex flex-wrap items-center justify-between gap-3 mt-1">
                          <p className="font-semibold text-ink font-mono tracking-wider">••••••••</p>
                          <Link href="/talent/profile">
                            <Button variant="secondary" className="min-h-[36px] px-3 py-1.5 text-xs">
                              Change Password
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={60}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Basic Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Full Name</p>
                        <p className="font-semibold text-ink">{profile.fullName || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Country</p>
                        <p className="font-semibold text-ink flex items-center gap-2">
                          {(() => {
                            // Check both 'country' and 'countryCode' fields in case it was saved to either
                            const code = profile.country || profile.countryCode;
                            const countryData = countries.find(c => c.dialCode === code);
                            
                            if (countryData) {
                              return (
                                <>
                                  <span className="text-xl leading-none">{countryData.flag}</span>
                                  <span>{countryData.name}</span>
                                  <span className="text-ink-muted text-sm font-normal">
                                    ({countryData.dialCode})
                                  </span>
                                </>
                              );
                            }
                            // Fallback if no match is found
                            return code || 'Not specified';
                          })()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Phone Number</p>
                        <p className="font-semibold text-ink">
                          {profile.countryCode && profile.phone 
                            ? `${profile.countryCode} ${profile.phone}` 
                            : 'Not specified'}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={120}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">About</h3>
                    <p className="text-sm md:text-base text-ink-muted whitespace-pre-wrap leading-relaxed">
                      {profile.bio || 'No bio provided yet.'}
                    </p>
                  </div>
                </Reveal>

                <Reveal delay={150}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Work Preferences</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Experience Level</p>
                        <p className="font-semibold text-ink capitalize">{profile.experience?.toLowerCase().replace('_', ' ') || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Expected Rate</p>
                        <p className="font-semibold text-ink tabular-nums">{profile.hourlyRate ? `$${profile.hourlyRate}/hr` : 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-subtle uppercase tracking-wider">Availability</p>
                        <p className="font-semibold text-ink capitalize">{profile.availability?.toLowerCase().replace('_', ' ') || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={180}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Links</h3>
                    <div className="space-y-3">
                      {profile.linkedinUrl ? (
                        <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-brand-ink hover:underline text-sm font-medium">
                          <Link2 className="w-4 h-4" />
                          LinkedIn Profile
                        </a>
                      ) : <p className="text-sm text-ink-subtle italic">No LinkedIn added</p>}

                      {profile.dribbbleUrl ? (
                        <a href={profile.dribbbleUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-brand-ink hover:underline text-sm font-medium">
                          <Link2 className="w-4 h-4" />
                          Dribbble / Behance
                        </a>
                      ) : <p className="text-sm text-ink-subtle italic">No Dribbble added</p>}

                      {profile.portfolioUrl ? (
                        <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-brand-ink hover:underline text-sm font-medium">
                          <ExternalLink className="w-4 h-4" />
                          Portfolio / GitHub
                        </a>
                      ) : <p className="text-sm text-ink-subtle italic">No Portfolio added</p>}
                    </div>
                  </div>
                </Reveal>
              </div>

              <div className="space-y-4 md:space-y-6">
                <Reveal delay={90}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills && profile.skills.length > 0 ? (
                        profile.skills.map((skill, index) => (
                          <Badge key={index} tone="primary" className="px-2.5 py-1">
                            {skill}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-sm text-ink-subtle italic">No skills added</p>
                      )}
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={150}>
                  <div className={cn(surfaceClass, 'p-4 md:p-6')}>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink mb-4">Projects ({profile.projects?.length || 0})</h3>
                    <div className="space-y-3">
                      {profile.projects && profile.projects.length > 0 ? (
                        profile.projects.map((project: any, idx: number) => (
                          <div key={idx} className="p-3.5 bg-surface-subtle border border-line rounded-item">
                            <p className="font-semibold text-ink text-sm">{project.title}</p>
                            {project.description && <p className="text-xs text-ink-muted mt-1">{project.description}</p>}
                            {project.projectUrl && (
                              <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-ink hover:underline mt-2 inline-block font-medium">View Project →</a>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-ink-subtle italic">No projects added</p>
                      )}
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </motion.div>
)}
      </main>

      {/* AI Agent - Positioned at exactly 33% from the bottom */}
      <div className="fixed right-3 sm:right-4 z-50 pointer-events-auto" style={{ bottom: '33%' }}>
        <FloatingAIChat profile={profile} />
      </div>

      {/* Overlay for mobile menu */}
      {showMobileMenu && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/20 dark:bg-black/40 z-20 backdrop-blur-sm"
          onClick={() => setShowMobileMenu(false)}
        />
      )}
    </div>
  );
}

function DiscoverTab({ profile }: { profile: any }) {
  const [activeDiscoverTab, setActiveDiscoverTab] = useState<'taaphire' | 'external'>('taaphire');
  const [swipeCards, setSwipeCards] = useState<any[]>([]);
  const [passedCards, setPassedCards] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`taaphire_passed_jobs_${profile.id}`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [externalJobs, setExternalJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage, setJobsPerPage] = useState(20);
  const [filters, setFilters] = useState({
    employmentType: [] as string[],
    experienceLevel: [] as string[],
    remoteType: [] as string[],
    salaryMin: '' as string | number,
    salaryMax: '' as string | number,
    datePosted: 'all',
    matchScore: 0,
    searchQuery: '',
    africaEligible: false,
  });
  const [sortBy, setSortBy] = useState('best_match');
  const [showPassedModal, setShowPassedModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { fetchDiscoverJobs(); }, []);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`taaphire_passed_jobs_${profile.id}`, JSON.stringify(passedCards));
    }
  }, [passedCards, profile.id]);

  const filteredExternalJobs = useMemo(() => {
    let filtered = [...externalJobs];
    if (filters.employmentType.length > 0) filtered = filtered.filter(job => job.employmentType && filters.employmentType.includes(job.employmentType));
    if (filters.experienceLevel.length > 0) filtered = filtered.filter(job => job.experienceLevel && filters.experienceLevel.includes(job.experienceLevel));
    if (filters.remoteType.length > 0) filtered = filtered.filter(job => job.remoteType && filters.remoteType.includes(job.remoteType));
    if (filters.salaryMin) filtered = filtered.filter(job => job.salaryMax && job.salaryMax >= Number(filters.salaryMin));
    if (filters.salaryMax) filtered = filtered.filter(job => job.salaryMin && job.salaryMin <= Number(filters.salaryMax));
    if (filters.datePosted !== 'all') {
      const now = new Date();
      filtered = filtered.filter(job => {
        if (!job.postedAt) return false;
        const postedAt = new Date(job.postedAt);
        if (postedAt.getFullYear() < 2020 || postedAt > now) return false;
        const diffTime = Math.abs(now.getTime() - postedAt.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
        if (filters.datePosted === '24h' && diffHours > 24) return false;
        if (filters.datePosted === '7d' && diffDays > 7) return false;
        if (filters.datePosted === '30d' && diffDays > 30) return false;
        return true;
      });
    }
    if (filters.matchScore > 0) filtered = filtered.filter(job => job.matchScore >= filters.matchScore);
    if (filters.africaEligible) filtered = filtered.filter(job => job.africaEligibility?.eligible === true);
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(job => job.title?.toLowerCase().includes(query) || job.companyName?.toLowerCase().includes(query) || job.skills?.some((s: string) => s.toLowerCase().includes(query)));
    }
    switch (sortBy) {
      case 'best_match': filtered.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0)); break;
      case 'newest': filtered.sort((a, b) => new Date(b.postedAt || 0).getTime() - new Date(a.postedAt || 0).getTime()); break;
      case 'salary_high': filtered.sort((a, b) => (b.salaryMax || 0) - (a.salaryMax || 0)); break;
      case 'salary_low': filtered.sort((a, b) => (a.salaryMin || 0) - (b.salaryMin || 0)); break;
    }
    return filtered;
  }, [externalJobs, filters, sortBy]);

  const fetchDiscoverJobs = async () => {
    try {
      const res = await fetch(`/api/talent/discover?talentId=${profile.id}`);
      const data = await res.json();
      if (data.jobs) {
        setSwipeCards(data.jobs.filter((job: any) => job.sourceType === 'TAAPHIRE'));
        setExternalJobs(data.jobs.filter((job: any) => job.sourceType === 'AI_SOURCED'));
      }
    } catch (error) { console.error('Failed to fetch discover jobs:', error); } 
    finally { setLoading(false); }
  };

  const handleSwipe = async (direction: 'left' | 'right' | 'up' | 'down') => {
    const swipedCard = swipeCards[0];
    if (!swipedCard) return;
    if (direction === 'left' || direction === 'down') {
      setPassedCards(prev => {
        const filtered = prev.filter(c => c.id !== swipedCard.id);
        return [swipedCard, ...filtered];
      });
    }
    try {
      await fetch('/api/talent/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          talentId: profile.id,
          roleBriefId: swipedCard.sourceType === 'TAAPHIRE' ? swipedCard.id : null,
          externalJobId: swipedCard.sourceType === 'AI_SOURCED' ? swipedCard.id : null,
          action: direction.toUpperCase(),
        }),
      });
    } catch (error) { console.error('Failed to record swipe:', error); }
    setSwipeCards((prev) => prev.slice(1));
  };

  const handleRestoreCard = (restoredCard: any) => {
    setPassedCards(prev => prev.filter(c => c.id !== restoredCard.id));
    setSwipeCards(prev => {
      if (prev.some(c => c.id === restoredCard.id)) return prev;
      return [restoredCard, ...prev];
    });
  };

  const handleViewJob = (job: any) => { setSelectedJob(job); setIsJobModalOpen(true); };
  const clearFilters = () => {
    setFilters({ employmentType: [], experienceLevel: [], remoteType: [], salaryMin: '', salaryMax: '', datePosted: 'all', matchScore: 0, searchQuery: '', africaEligible: false });
  };
  const toggleFilter = (category: keyof typeof filters, value: string) => {
    setFilters(prev => {
      const current = prev[category] as string[];
      const updated = current.includes(value) ? current.filter(item => item !== value) : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const totalPages = Math.ceil(filteredExternalJobs.length / jobsPerPage);
  const startIndex = (currentPage - 1) * jobsPerPage;
  const endIndex = startIndex + jobsPerPage;
  const currentExternalJobs = filteredExternalJobs.slice(startIndex, endIndex);
  const activeFiltersCount = filters.employmentType.length + filters.experienceLevel.length + filters.remoteType.length + (filters.salaryMin ? 1 : 0) + (filters.salaryMax ? 1 : 0) + (filters.datePosted !== 'all' ? 1 : 0) + (filters.matchScore > 0 ? 1 : 0) + (filters.africaEligible ? 1 : 0);

  if (loading) return <DashboardLoading label="Loading opportunities" />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4 md:space-y-6">
      <SlidingTabs
        label="Job sources"
        variant="solid"
        fullWidth
        value={activeDiscoverTab}
        onChange={(id) => setActiveDiscoverTab(id as 'taaphire' | 'external')}
        items={[
          {
            id: 'taaphire',
            label: 'TaapHire Jobs',
            badge: swipeCards.length > 0 ? <Badge tone="primary" className="px-2 py-0.5 text-[11px]">{swipeCards.length}</Badge> : undefined,
          },
          {
            id: 'external',
            label: 'External Jobs',
            badge: externalJobs.length > 0 ? <Badge tone="neutral" className="px-2 py-0.5 text-[11px]">{externalJobs.length}</Badge> : undefined,
          },
        ]}
      />

      {activeDiscoverTab === 'taaphire' && (
        <>
          {swipeCards.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-5 w-5" />}
              title="No more TaapHire jobs"
              description="Check the External Jobs tab for more opportunities!"
            />
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[50vh] md:min-h-[60vh] px-4">
              <div className="relative w-full max-w-md h-[450px] md:h-[520px]">
                {swipeCards.slice(0, 3).reverse().map((card, index) => {
                  const realIndex = swipeCards.length - 1 - index;
                  const offset = (2 - realIndex) * 8;
                  const rotation = (2 - realIndex) * 4;
                  return (
                    <div key={card.id} className="absolute inset-0 transition-transform duration-300" style={{ transform: `translateY(${offset}px) rotate(${rotation}deg)`, zIndex: realIndex }}>
                      <SwipeCard card={card} onSwipe={handleSwipe} onViewDetails={() => handleViewJob(card)} type="job" />
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-6 mt-6 md:mt-8">
                <button onClick={() => handleSwipe('left')} className="h-14 w-14 md:h-16 md:w-16 flex items-center justify-center rounded-full bg-surface border border-danger-line text-danger-ink hover:bg-danger-soft transition-all shadow-sm hover:scale-105 active:scale-95" aria-label="Pass" title="Pass">
                  <X className="w-6 h-6 md:w-7 md:h-7" />
                </button>
                <button onClick={() => handleSwipe('right')} className="h-14 w-14 md:h-16 md:w-16 flex items-center justify-center rounded-full bg-brand-strong text-white hover:bg-brand-deep transition-all shadow-md hover:scale-105 active:scale-95" aria-label="Like" title="Like">
                  <Heart className="w-6 h-6 md:w-7 md:h-7" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {activeDiscoverTab === 'external' && (
        <div className="space-y-4 md:space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-display font-bold text-ink">External Opportunities</h2>
                <p className="text-sm text-ink-muted mt-1">{filteredExternalJobs.length} {filteredExternalJobs.length === 1 ? 'job' : 'jobs'} found</p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 sm:flex-none sm:w-64">
                  <input type="text" placeholder="Search jobs..." value={filters.searchQuery} onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))} style={{ paddingLeft: '2.5rem' }} className={cn(controlClass, 'min-h-[42px] py-2')} />
                  <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={cn(controlClass, 'min-h-[42px] py-2 sm:w-auto')}>
                  <option value="best_match">Best Match</option>
                  <option value="newest">Newest First</option>
                  <option value="salary_high">Salary: High to Low</option>
                  <option value="salary_low">Salary: Low to High</option>
                </select>
                <Button variant={showFilters || activeFiltersCount > 0 ? 'primary' : 'secondary'} onClick={() => setShowFilters(!showFilters)} className="w-full sm:w-auto min-h-[42px] py-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters {activeFiltersCount > 0 && <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{activeFiltersCount}</span>}
                </Button>
                {activeFiltersCount > 0 && <Button variant="ghost" onClick={clearFilters} className="w-full sm:w-auto min-h-[42px] py-2">Clear all</Button>}
              </div>
            </div>

            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className={cn(surfaceClass, 'p-4 md:p-6 space-y-6 overflow-hidden')}>
                <div>
                  <label className="text-sm font-semibold text-ink mb-3 block">Employment Type</label>
                  <div className="flex flex-wrap gap-2">
                    {['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FIXED_TERM'].map((type) => (
                      <button key={type} onClick={() => toggleFilter('employmentType', type)} className={`px-4 py-2 rounded-control text-sm font-medium transition-colors border ${filters.employmentType.includes(type) ? 'bg-brand-strong border-brand-strong text-white' : 'bg-surface-subtle border-line text-ink-muted hover:text-ink hover:border-line-strong'}`}>{type.replace('_', ' ')}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink mb-3 block">Experience Level</label>
                  <div className="flex flex-wrap gap-2">
                    {['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'EXPERT'].map((level) => (
                      <button key={level} onClick={() => toggleFilter('experienceLevel', level)} className={`px-4 py-2 rounded-control text-sm font-medium transition-colors border ${filters.experienceLevel.includes(level) ? 'bg-brand-strong border-brand-strong text-white' : 'bg-surface-subtle border-line text-ink-muted hover:text-ink hover:border-line-strong'}`}>{level.charAt(0) + level.slice(1).toLowerCase()}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink mb-3 block">Work Mode</label>
                  <div className="flex flex-wrap gap-2">
                    {['Remote', 'Hybrid', 'Onsite'].map((type) => (
                      <button key={type} onClick={() => toggleFilter('remoteType', type)} className={`px-4 py-2 rounded-control text-sm font-medium transition-colors border ${filters.remoteType.includes(type) ? 'bg-brand-strong border-brand-strong text-white' : 'bg-surface-subtle border-line text-ink-muted hover:text-ink hover:border-line-strong'}`}>{type}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink mb-3 block">Salary Range (USD)</label>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input type="number" placeholder="Min" value={filters.salaryMin} onChange={(e) => setFilters(prev => ({ ...prev, salaryMin: e.target.value }))} className={cn(controlClass, 'flex-1')} />
                    <input type="number" placeholder="Max" value={filters.salaryMax} onChange={(e) => setFilters(prev => ({ ...prev, salaryMax: e.target.value }))} className={cn(controlClass, 'flex-1')} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink mb-3 block">Date Posted</label>
                  <div className="flex flex-wrap gap-2">
                    {[{ value: 'all', label: 'Any Time' }, { value: '24h', label: 'Last 24 Hours' }, { value: '7d', label: 'Last 7 Days' }, { value: '30d', label: 'Last 30 Days' }].map((option) => (
                      <button key={option.value} onClick={() => setFilters(prev => ({ ...prev, datePosted: option.value }))} className={`px-4 py-2 rounded-control text-sm font-medium transition-colors border ${filters.datePosted === option.value ? 'bg-brand-strong border-brand-strong text-white' : 'bg-surface-subtle border-line text-ink-muted hover:text-ink hover:border-line-strong'}`}>{option.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink mb-3 block">Minimum Match Score: {filters.matchScore}%</label>
                  <input type="range" min="0" max="100" step="5" value={filters.matchScore} onChange={(e) => setFilters(prev => ({ ...prev, matchScore: Number(e.target.value) }))} className="w-full h-2 bg-line rounded-lg appearance-none cursor-pointer accent-brand-strong" />
                  <div className="flex justify-between text-xs text-ink-subtle mt-1"><span>0%</span><span>50%</span><span>100%</span></div>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="africaEligible" checked={filters.africaEligible} onChange={(e) => setFilters(prev => ({ ...prev, africaEligible: e.target.checked }))} className="w-5 h-5 rounded border-line-strong accent-brand-strong" />
                  <label htmlFor="africaEligible" className="text-sm font-medium text-ink">Show only Africa-eligible jobs</label>
                </div>
              </motion.div>
            )}

            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2">
                {filters.employmentType.map(type => (<span key={type} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">{type.replace('_', ' ')}<button onClick={() => toggleFilter('employmentType', type)} aria-label={`Remove ${type} filter`} className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>))}
                {filters.experienceLevel.map(level => (<span key={level} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">{level.charAt(0) + level.slice(1).toLowerCase()}<button onClick={() => toggleFilter('experienceLevel', level)} aria-label={`Remove ${level} filter`} className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>))}
                {filters.remoteType.map(type => (<span key={type} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">{type}<button onClick={() => toggleFilter('remoteType', type)} aria-label={`Remove ${type} filter`} className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>))}
                {(filters.salaryMin || filters.salaryMax) && (<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">${filters.salaryMin || 0} - ${filters.salaryMax || '∞'}<button onClick={() => setFilters(prev => ({ ...prev, salaryMin: '', salaryMax: '' }))} aria-label="Remove salary filter" className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>)}
                {filters.datePosted !== 'all' && (<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">{filters.datePosted === '24h' ? 'Last 24h' : filters.datePosted === '7d' ? 'Last 7 days' : 'Last 30 days'}<button onClick={() => setFilters(prev => ({ ...prev, datePosted: 'all' }))} aria-label="Remove date filter" className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>)}
                {filters.matchScore > 0 && (<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">{filters.matchScore}%+ Match<button onClick={() => setFilters(prev => ({ ...prev, matchScore: 0 }))} aria-label="Remove match score filter" className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>)}
                {filters.africaEligible && (<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft border border-brand-line text-brand-ink text-xs font-medium">Africa Eligible<button onClick={() => setFilters(prev => ({ ...prev, africaEligible: false }))} aria-label="Remove Africa eligible filter" className="hover:text-brand-deep"><X className="w-3.5 h-3.5" /></button></span>)}
              </div>
            )}
          </div>

          {currentExternalJobs.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No external jobs found"
              description="Try adjusting your filters to see more results"
              action={<Button onClick={clearFilters}>Clear All Filters</Button>}
            />
          ) : (
            <>
              <div className="grid gap-4">
                {currentExternalJobs.map((job, idx) => (
                  <Reveal key={job.id} delay={Math.min(idx, 4) * 50}>
                    <div className={cn(surfaceClass, 'p-4 md:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
                      <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
                        {/* Left Column - Job Info */}
                        <div className="flex-1 space-y-3 min-w-0">
                          {/* Top Row: Badges & Match Score */}
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="accent" className="gap-1"><Sparkles className="w-3 h-3" />AI SOURCED</Badge>
                            {job.isVerified && <Badge tone="success" className="gap-1"><Check className="w-3 h-3" />Verified</Badge>}
                            {job.africaEligibility?.eligible && <Badge tone="primary" className="gap-1"><Globe className="w-3 h-3" />Africa Eligible</Badge>}
                            <Badge tone={job.matchScore >= 80 ? 'primary' : 'neutral'} className="ml-auto font-semibold tabular-nums">
                              {job.matchScore}% Match
                            </Badge>
                          </div>

                          {/* Job Title */}
                          <div>
                            <h3 onClick={() => handleViewJob(job)} className="text-lg md:text-xl font-display font-semibold text-ink hover:text-brand-ink cursor-pointer transition-colors">
                              {job.title}
                            </h3>
                            <p className="text-sm text-ink-muted mt-1">
                              {job.companyName} • {job.location || 'Remote'}
                            </p>
                          </div>

                          {/* Job Meta Tags */}
                          <div className="flex flex-wrap gap-2">
                            {job.employmentType && <Badge tone="neutral">{job.employmentType.replace('_', ' ')}</Badge>}
                            {job.experienceLevel && <Badge tone="neutral">{job.experienceLevel}</Badge>}
                            {job.remoteType && <Badge tone="neutral">{job.remoteType}</Badge>}
                            {job.salaryMin && job.salaryMax && <Badge tone="primary">{job.currency} {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()}</Badge>}
                            {job.postedAt && <Badge tone="primary">Posted {new Date(job.postedAt).toLocaleDateString()}</Badge>}
                          </div>

                          {/* Skills */}
                          <div>
                            <p className="text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-2">Required Skills</p>
                            <div className="flex flex-wrap gap-2">
                              {job.skills?.slice(0, 6).map((skill: string, i: number) => {
                                const isMatched = job.matchedSkills?.includes(skill);
                                return (
                                  <Badge key={i} tone={isMatched ? 'success' : 'neutral'} className={isMatched ? 'gap-1' : ''}>
                                    {isMatched && <Check className="w-3 h-3" />}{skill}
                                  </Badge>
                                );
                              })}
                            </div>
                          </div>

                          {/* Match Explanation */}
                          {job.matchExplanation && <p className="text-sm text-ink-muted italic">{job.matchExplanation}</p>}
                        </div>

                        {/* Right Column - Action Buttons */}
                        <div className="flex flex-row lg:flex-col gap-2 lg:w-[180px] shrink-0">
                          {job.applicationUrl ? (
                            <a href={job.applicationUrl} target="_blank" rel="noopener noreferrer" className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-strong hover:bg-brand-deep text-white rounded-control font-semibold text-sm transition-colors">
                              <ExternalLink className="w-4 h-4" />
                              Apply
                            </a>
                          ) : (
                            <Button onClick={() => handleViewJob(job)} className="flex-1 lg:flex-none w-full">
                              View Details
                            </Button>
                          )}
                          <Button variant="secondary" onClick={() => handleViewJob(job)} className="flex-1 lg:flex-none w-full">
                            Preview
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
              
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-6 border-t border-line gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <span className="text-sm text-ink-muted text-center sm:text-left">Showing {startIndex + 1}-{Math.min(endIndex, filteredExternalJobs.length)} of {filteredExternalJobs.length} jobs</span>
                    <select value={jobsPerPage} onChange={(e) => { setJobsPerPage(Number(e.target.value)); setCurrentPage(1); }} className={cn(controlClass, 'min-h-[40px] py-1.5 sm:w-auto')}>
                      <option value={20}>20 per page</option>
                      <option value={50}>50 per page</option>
                      <option value={100}>100 per page</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-center sm:justify-end gap-2">
                    <Button variant="secondary" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} className="min-h-[40px] px-3 py-1.5">Previous</Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) pageNum = i + 1;
                        else if (currentPage <= 3) pageNum = i + 1;
                        else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                        else pageNum = currentPage - 2 + i;
                        return (<button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={`w-10 h-10 rounded-control font-medium text-sm transition-colors ${currentPage === pageNum ? 'bg-brand-strong text-white' : 'border border-line text-ink-muted hover:bg-surface-subtle hover:text-ink'}`}>{pageNum}</button>);
                      })}
                    </div>
                    <Button variant="secondary" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="min-h-[40px] px-3 py-1.5">Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} talentId={profile.id} />

      {showPassedModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-[overlay-in_200ms_ease-out]">
          <div className="bg-surface rounded-t-panel sm:rounded-panel shadow-2xl w-full sm:max-w-lg max-h-[85vh] overflow-y-auto border border-line animate-[dialog-in_300ms_var(--ease-out-soft)]">
            <div className="sticky top-0 bg-surface border-b border-line p-4 flex items-center justify-between">
              <h3 className="text-lg font-display font-semibold text-ink">Passed Jobs</h3>
              <button onClick={() => setShowPassedModal(false)} aria-label="Close passed jobs" className="p-2 hover:bg-surface-subtle rounded-control text-ink-muted hover:text-ink transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              {passedCards.map((card) => (
                <div key={card.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-surface-subtle rounded-item border border-line">
                  <div className="flex-1 w-full pr-0 sm:pr-4 min-w-0">
                    <button onClick={() => { handleViewJob(card); setShowPassedModal(false); }} className="font-semibold text-ink hover:text-brand-ink hover:underline text-left flex items-center gap-2 group w-full">
                      <span className="truncate">{card.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <p className="text-xs text-ink-muted mt-1 line-clamp-2">{card.description}</p>
                  </div>
                  <Button onClick={() => handleRestoreCard(card)} className="w-full sm:w-auto whitespace-nowrap min-h-[38px] px-4 py-1.5">Restore</Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function MatchesTab({ profile }: { profile: any }) {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { if (profile?.id) fetchMatches(); }, [profile?.id]);

  const fetchMatches = async () => {
    try {
      const res = await fetch(`/api/talent/matches?talentId=${profile.id}`);
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (err) { console.error('Failed to fetch matches:', err); } 
    finally { setLoading(false); }
  };

  const handleViewJob = (job: any) => { if (job) { setSelectedJob(job); setIsModalOpen(true); } };

  if (loading) return <DashboardLoading label="Loading matches" />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-display font-bold text-ink">Your Matches</h2>
        <p className="text-sm text-ink-muted mt-1">You and the employer have both swiped right. Start a conversation to finalize the hire!</p>
      </div>
      {matches.length === 0 ? (
        <EmptyState
          icon={<Target className="h-5 w-5" />}
          title="No matches yet"
          description="Keep swiping on the Jobs tab to find your perfect role!"
        />
      ) : (
        <div className="grid gap-4">
          {matches.map((match: any) => (
            <div key={match.id} className={cn(surfaceClass, 'p-4 md:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <button onClick={() => handleViewJob(match.roleBrief)} className="font-semibold text-base md:text-lg text-ink hover:text-brand-ink hover:underline text-left transition-colors flex items-center gap-2 group">
                    {match.roleBrief?.title || 'Untitled Role'}
                    <ExternalLink className="w-4 h-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  <p className="text-sm text-ink-muted mt-1">{match.employer?.companyName || 'Company'} • Matched {new Date(match.createdAt).toLocaleDateString()}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge tone="primary">{match.roleBrief?.employmentType?.replace('_', ' ') || 'Contract'}</Badge>
                    <Badge tone="neutral">{match.roleBrief?.country || 'Remote'}</Badge>
                  </div>
                </div>
                <Link href={`/talent/messages?matchId=${match.id}`} className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto whitespace-nowrap">
                    <MessageSquare className="w-4 h-4" />Message
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      <JobPreviewModal job={selectedJob} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}

function MessagesTab({ profile }: { profile: any }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <EmptyState
        icon={<MessageSquare className="h-5 w-5" />}
        title="Messages"
        description="Real-time chat interface will be rendered here."
        className="py-16"
      />
    </motion.div>
  );
}

function InterviewsTab({ profile }: { profile: any }) {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  useEffect(() => { fetchInterviews(); }, []);

  const fetchInterviews = async () => {
    try {
      const res = await fetch(`/api/interviews?userId=${profile.id}&userType=talent`);
      const data = await res.json();
      setInterviews(data.interviews || []);
    } catch (error) { console.error('Failed to fetch interviews:', error); } 
    finally { setLoading(false); }
  };

  const handleViewJob = (job: any) => { setSelectedJob(job); setIsJobModalOpen(true); };

  if (loading) return <DashboardLoading label="Loading interviews" />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-display font-bold text-ink">My Interviews</h2>
        <p className="text-sm text-ink-muted mt-1">View your upcoming and past interviews</p>
      </div>
      {interviews.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-5 w-5" />}
          title="No interviews scheduled"
          description="When employers schedule interviews with you, they will appear here"
        />
      ) : (
        <div className="grid gap-4">
          {interviews.map((interview, idx) => (
            <Reveal key={interview.id} delay={Math.min(idx, 4) * 50}>
              <div className={cn(surfaceClass, 'p-4 md:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <button onClick={() => handleViewJob(interview.roleBrief)} className="text-base md:text-lg font-semibold text-brand-ink hover:underline flex items-center gap-2 mb-1 text-left">
                      {interview.roleBrief?.title || 'Interview'}
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </button>
                    <p className="text-sm text-ink-muted mb-3">with {interview.match?.employer?.companyName || 'Employer'}</p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-ink">
                        <Calendar className="w-4 h-4 text-brand-ink shrink-0" />
                        <span>{new Date(interview.date).toLocaleDateString()} at {interview.time} ({interview.timezone})</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-ink">
                        <Clock className="w-4 h-4 text-brand-ink shrink-0" />
                        <span>{interview.duration} minutes</span>
                      </div>
                      {interview.meetingLink && (
                        <div className="flex items-center gap-2 text-sm">
                          <Link2 className="w-4 h-4 text-brand-ink shrink-0" />
                          <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-brand-ink font-medium hover:underline">Join Meeting</a>
                        </div>
                      )}
                    </div>
                    {interview.notes && (
                      <div className="p-4 bg-warning-soft rounded-item border border-warning-line">
                        <p className="text-sm font-medium text-ink">Preparation Notes:</p>
                        <p className="text-sm text-ink-muted mt-1">{interview.notes}</p>
                      </div>
                    )}
                  </div>
                  <Badge tone={statusTone(interview.status)} className="self-start px-3 py-1">
                    {interview.status}
                  </Badge>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />
    </motion.div>
  );
}

function ContractsTab({ profile }: { profile: any }) {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => { if (profile?.id) fetchContracts(); }, [profile?.id]);

  const fetchContracts = async () => {
    try {
      const res = await fetch(`/api/contracts?userId=${profile.id}&userType=talent&status=ALL`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch (error) { console.error('Failed to fetch contracts:', error); } 
    finally { setLoading(false); }
  };

  const handleAcceptOffer = async (contractId: string) => {
    if (!confirm('Are you sure you want to accept this contract? This will activate it.')) return;
    setActionLoading(contractId);
    try {
      const res = await fetch('/api/contracts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId, status: 'ACTIVE', userId: profile.id, userName: profile.fullName, userRole: 'TALENT', description: 'CONTRACT_ACCEPTED' }),
      });
      if (res.ok) {
        alert('Contract accepted! You can now start working.');
        fetchContracts();
      }
    } catch (error) { console.error('Failed to accept contract:', error); } 
    finally { setActionLoading(null); }
  };

  if (loading) return <DashboardLoading label="Loading contracts" />;

  const filteredContracts = activeFilter === 'ALL' ? contracts : contracts.filter(c => c.status === activeFilter || (activeFilter === 'PENDING' && (c.status === 'PENDING_ACCEPTANCE' || c.status === 'CHANGES_REQUESTED')));

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl md:text-2xl font-display font-bold text-ink">My Contracts</h2>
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
            return (
              <div key={contract.id} className={cn(surfaceClass, 'p-4 md:p-6 transition-[border-color] duration-200 hover:border-brand-line')}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge tone={statusTone(contract.status)}>
                        {contract.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-ink-subtle">{new Date(contract.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-base md:text-lg font-display font-semibold text-ink">{contract.roleBrief?.title || 'Contract'}</h3>
                    <p className="text-sm text-ink-muted">{contract.employer?.companyName || 'Employer'}</p>
                    <p className="text-sm text-ink-muted mt-1">Start: {new Date(contract.startDate).toLocaleDateString()}</p>
                    {contract.status === 'ACTIVE' && (
                      <div className="mt-4 w-full max-w-xs">
                        <ProgressBar value={progress} label={`Progress (${approved}/${total} Deliverables)`} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 w-full md:w-auto md:min-w-[180px]">
                    {contract.status === 'PENDING_ACCEPTANCE' && (
                      <Button onClick={() => handleAcceptOffer(contract.id)} disabled={actionLoading === contract.id} loading={actionLoading === contract.id} className="w-full">
                        {actionLoading === contract.id ? 'Processing...' : 'Accept Offer'}
                      </Button>
                    )}
                    {(contract.status === 'ACTIVE' || contract.status === 'COMPLETED') && (
                      <Button onClick={() => router.push(`/talent/contracts/${contract.id}`)} className="w-full">Open Workspace</Button>
                    )}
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

function TalentPaymentsTab({ profile }: { profile: any }) {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [stats, setStats] = useState({ thisMonth: 0, lastMonth: 0, allTime: 0, pending: 0, availableBalance: 0 });
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [showAddBankModal, setShowAddBankModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<number | ''>('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');

  useEffect(() => { if (profile?.id) { fetchPaymentData(); fetchBankAccounts(); } }, [profile?.id]);

const fetchPaymentData = async () => {
  try {
    // ✅ Call the stats endpoint instead of /api/payouts
    const res = await fetch(`/api/payments/stats?userId=${profile.id}&userType=talent`);
    const data = await res.json();
    
    // ✅ Use the backend-calculated wallet balance
    setStats({ 
      thisMonth: data.thisMonth || 0, 
      lastMonth: data.lastMonth || 0, 
      allTime: data.allTime || 0, 
      pending: data.pending || 0, 
      availableBalance: data.availableBalance || 0 // Comes directly from the Wallet model
    });
    
    // Set the payout history for the UI lists
    setPayouts(data.payouts || []);
    
  } catch (error) { 
    console.error('Failed to fetch payment data:', error); 
  } finally { 
    setLoading(false); 
  }
};

  const fetchBankAccounts = async () => {
    try {
      const res = await fetch(`/api/talent/bank-accounts?talentId=${profile.id}`);
      if (res.ok) {
        const data = await res.json();
        const accounts = data.accounts || [];
        setBankAccounts(accounts);
        const defaultAccount = accounts.find((a: any) => a.isDefault);
        if (defaultAccount) setSelectedAccountId(defaultAccount.id);
        else if (accounts.length > 0) setSelectedAccountId(accounts[0].id);
      }
    } catch (error) { console.error('Failed to fetch bank accounts:', error); }
  };

    const handleWithdraw = async () => {
    const amount = Number(withdrawAmount);
    
    // 1. Basic Validation
    if (!amount || amount <= 0) { 
      alert('Please enter a valid withdrawal amount.'); 
      return; 
    }
    if (amount > stats.availableBalance) { 
      alert('Insufficient available balance.'); 
      return; 
    }
    if (!selectedAccountId) { 
      alert('Please select or add a bank account.'); 
      return; 
    }
    
    // 2. Calculate fee for UI confirmation (Backend will verify this)
    const fee = amount * 0.01;
    const netAmount = amount - fee;
    
    if (!confirm(`Withdraw $${netAmount.toFixed(2)} (Fee: $${fee.toFixed(2)}) to your bank account?`)) {
      return;
    }
    
    setWithdrawing(true);
    try {
      const res = await fetch('/api/talent/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // We only send the raw amount and account ID. Backend calculates fee securely.
        body: JSON.stringify({ 
          talentId: profile.id, 
          amount, 
          bankAccountId: selectedAccountId 
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to process withdrawal');
      }
      
      alert('Withdrawal request submitted successfully! Funds are being processed.');
      setWithdrawAmount('');
      setShowWithdrawForm(false);
      
      // Refresh the payment stats to reflect the new pending balance
      await fetchPaymentData();
      
    } catch (error: any) { 
      console.error('Withdrawal error:', error); 
      alert(error.message || 'Failed to process withdrawal'); 
    } finally { 
      setWithdrawing(false); 
    }
  };

  if (loading) return <DashboardLoading label="Loading payments" />;

  const upcomingPayouts = payouts.filter((p: any) => p.status === 'PENDING' || p.status === 'PROCESSING');
  const payoutHistory = payouts.filter((p: any) => p.status === 'COMPLETED' || p.status === 'FAILED');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 md:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: 'This Month', value: stats.thisMonth, chip: 'bg-surface-subtle text-ink border-line' },
          { label: 'Last Month', value: stats.lastMonth, chip: 'bg-surface-subtle text-ink border-line' },
          { label: 'All Time', value: stats.allTime, chip: 'bg-brand-soft text-brand-ink border-brand-line' },
          { label: 'Pending', value: stats.pending, chip: 'bg-warning-soft text-warning-ink border-warning-line' },
        ].map((card, index) => (
          <Reveal key={card.label} delay={index * 60} className="h-full">
            <div className={cn(surfaceClass, 'h-full p-5')}>
              <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium mb-3', card.chip)}>{card.label}</span>
              <p className="text-2xl md:text-3xl font-display font-bold text-ink tabular-nums">${card.value.toLocaleString()}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="space-y-6">
        <div className="relative overflow-hidden bg-gradient-to-r from-brand-strong to-brand-deep border border-brand-line rounded-surface p-5 md:p-6 shadow-lg">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4 md:gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-panel bg-white/15 border border-white/20">
                  <Wallet className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-display font-semibold text-white">Available for Withdrawal</h3>
                  <p className="text-sm text-white/80">Funds ready to be withdrawn</p>
                </div>
              </div>
              <div className="mt-4 inline-flex min-w-[260px] max-w-full flex-col rounded-panel border border-white/20 bg-black/15 px-5 py-4">
                <span className="text-xs font-medium uppercase tracking-wider text-white/80">Withdrawable Balance</span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl md:text-4xl font-display font-bold tracking-tight text-white tabular-nums">${stats.availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <span className="text-sm font-semibold text-white/90">USD</span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-white/85">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                Available to withdraw
              </div>
            </div>
            <div className="shrink-0 w-full lg:w-auto">
              <Button onClick={() => setShowWithdrawForm(!showWithdrawForm)} disabled={withdrawing || stats.availableBalance <= 0} variant="secondary" className="w-full lg:w-auto px-8 font-semibold">
                {showWithdrawForm ? 'Cancel' : 'Withdraw Now'}
              </Button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showWithdrawForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className={cn(surfaceClass, 'overflow-hidden p-4 md:p-6')}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h3 className="text-lg font-display font-semibold text-ink">Withdrawal Details</h3>
                <Button onClick={() => setShowAddBankModal(true)} variant="secondary" className="w-full sm:w-auto min-h-[38px] px-3.5 py-1.5 text-xs"><Plus className="w-4 h-4" />Add Bank Account</Button>
              </div>
              {bankAccounts.length === 0 ? (
                <div className="text-center py-8 bg-surface-subtle rounded-panel border border-dashed border-line-strong">
                  <p className="text-ink-muted mb-4 text-sm">No bank accounts added yet.</p>
                  <Button onClick={() => setShowAddBankModal(true)}><Plus className="w-4 h-4" />Add Your First Bank Account</Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div>
                      <label className={labelClass}>Destination Bank</label>
                      <select value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)} className={controlClass}>
                        {bankAccounts.map((acc: any) => (<option key={acc.id} value={acc.id}>{acc.bankName} (****{acc.accountNumber?.slice(-4)}) - {acc.currency} {acc.isDefault ? '(Default)' : ''}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Withdrawal Amount ($)</label>
                      <input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value === '' ? '' : Number(e.target.value))} placeholder="0.00" className={controlClass} max={stats.availableBalance} min={0} step="0.01" />
                    </div>
                  </div>
                  {Number(withdrawAmount) > 0 && (
                    <div className="p-4 bg-brand-soft rounded-panel border border-brand-line space-y-2">
                      <div className="flex justify-between text-sm"><span className="text-ink-muted">Withdrawal Amount</span><span className="font-medium text-ink tabular-nums">${Number(withdrawAmount).toFixed(2)}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-ink-muted">Processing Fee (1%)</span><span className="font-medium text-ink tabular-nums">-${(Number(withdrawAmount) * 0.01).toFixed(2)}</span></div>
                      <div className="border-t border-brand-line pt-2 flex justify-between"><span className="font-bold text-ink">Net Amount to Bank</span><span className="font-bold text-brand-ink tabular-nums">${(Number(withdrawAmount) * 0.99).toFixed(2)}</span></div>
                    </div>
                  )}
                  <Button onClick={handleWithdraw} disabled={withdrawing || !withdrawAmount || Number(withdrawAmount) <= 0 || Number(withdrawAmount) > stats.availableBalance} loading={withdrawing} className="w-full py-3 font-semibold">
                    Confirm Withdrawal
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={cn(surfaceClass, 'overflow-hidden')}>
        <div className="p-4 md:p-6 border-b border-line">
          <h3 className="text-base md:text-lg font-display font-semibold text-ink">Payment Schedule</h3>
        </div>
        <div className="divide-y divide-line">
          {upcomingPayouts.length > 0 ? (
            upcomingPayouts.map((payout: any) => (
              <div key={payout.id} className="p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-subtle transition-colors">
                <div>
                  <p className="font-medium text-ink">{payout.contract?.roleBrief?.title || 'Contract Payment'}</p>
                  <p className="text-sm text-ink-muted">{payout.contract?.employer?.companyName || 'Employer'}</p>
                </div>
                <div className="sm:text-right flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5">
                  <p className="font-bold text-brand-ink tabular-nums">{payout.currency || 'USD'} {payout.amount.toLocaleString()}</p>
                  <Badge tone={statusTone(payout.status)}>{payout.status}</Badge>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-ink-muted text-sm">No upcoming payments</div>
          )}
        </div>
      </div>

      <div className={cn(surfaceClass, 'overflow-hidden')}>
        <div className="p-4 md:p-6 border-b border-line">
          <h3 className="text-base md:text-lg font-display font-semibold text-ink">Payment History</h3>
        </div>
        <div className="divide-y divide-line">
          {payoutHistory.length > 0 ? (
            payoutHistory.map((payout: any) => (
              <div key={payout.id} className="p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-subtle transition-colors">
                <div>
                  <p className="font-medium text-ink">{payout.contract?.roleBrief?.title || 'Contract Payment'}</p>
                  <p className="text-sm text-ink-muted">{new Date(payout.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="sm:text-right flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5">
                  <p className={cn('font-bold tabular-nums', payout.status === 'COMPLETED' ? 'text-success-ink' : payout.status === 'FAILED' || payout.status === 'CANCELLED' ? 'text-danger-ink' : 'text-ink')}>{payout.status === 'COMPLETED' ? '+' : '-'}{payout.currency || 'USD'} {payout.amount.toLocaleString()}</p>
                  <Badge tone={statusTone(payout.status)}>{payout.status}</Badge>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-ink-muted text-sm">No payment history yet</div>
          )}
        </div>
      </div>

      {showAddBankModal && (
        <AddBankAccountModal talentId={profile.id} onClose={() => setShowAddBankModal(false)} onSuccess={() => { setShowAddBankModal(false); fetchBankAccounts(); }} />
      )}
    </motion.div>
  );
}

function AddBankAccountModal({ talentId, onClose, onSuccess }: { talentId: string; onClose: () => void; onSuccess: () => void }) {
  const [countryCode, setCountryCode] = useState('NG');
  const [formData, setFormData] = useState({ bankName: '', accountNumber: '', accountName: '', bankCode: '', swiftCode: '', isDefault: false });
  const [loading, setLoading] = useState(false);
  const config = BANK_CONFIGS[countryCode as keyof typeof BANK_CONFIGS];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/talent/bank-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ talentId, country: countryCode, currency: config.currency, ...formData }),
      });
      if (res.ok) { onSuccess(); } 
      else {
        const data = await res.json();
        alert(data.error || 'Failed to save bank account');
      }
    } catch (error) { alert('An error occurred while saving the bank account.'); } 
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-[overlay-in_200ms_ease-out]">
      <div className="bg-surface rounded-t-panel sm:rounded-panel p-6 w-full sm:max-w-md border border-line shadow-2xl max-h-[90vh] overflow-y-auto animate-[dialog-in_300ms_var(--ease-out-soft)]">
        <h3 className="text-xl font-display font-bold mb-4 text-ink">Add Bank Account</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Country</label>
            <select className={controlClass} value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
              {Object.entries(BANK_CONFIGS).map(([code, cfg]) => (<option key={code} value={code}>{cfg.country} ({cfg.currency})</option>))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Bank Name</label>
            <input required className={controlClass} value={formData.bankName} onChange={(e) => setFormData({...formData, bankName: e.target.value})} />
          </div>
          <div>
            <label className={labelClass}>Account Number</label>
            <input required className={controlClass} value={formData.accountNumber} onChange={(e) => setFormData({...formData, accountNumber: e.target.value})} />
          </div>
          <div>
            <label className={labelClass}>Account Holder Name</label>
            <input required className={controlClass} value={formData.accountName} onChange={(e) => setFormData({...formData, accountName: e.target.value})} />
          </div>
          {config.requiresBankCode && (
            <div>
              <label className={labelClass}>Bank Code</label>
              <input required className={controlClass} value={formData.bankCode} onChange={(e) => setFormData({...formData, bankCode: e.target.value})} />
            </div>
          )}
          {config.requiresSwift && (
            <div>
              <label className={labelClass}>SWIFT / BIC Code</label>
              <input required className={controlClass} value={formData.swiftCode} onChange={(e) => setFormData({...formData, swiftCode: e.target.value})} />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-line-strong accent-brand-strong" checked={formData.isDefault} onChange={(e) => setFormData({...formData, isDefault: e.target.checked})} />
            Set as default withdrawal account
          </label>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={loading} loading={loading} className="flex-1">
              {loading ? 'Saving...' : 'Save Account'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TalentDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-page">
        <FourDotLoader label="Loading dashboard" />
      </div>
    }>
      <TalentDashboardContent />
    </Suspense>
  );
}