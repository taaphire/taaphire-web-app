'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ProfileLevelBadge } from '@/components/talent/ProfileLevelBadge';
import { Button } from '@/components/ui/button';
import { getUserSession } from '@/lib/auth';
import { Logo } from '@/components/shared/Logo';
import { SwipeCard } from '@/components/shared/SwipeCard'; 
import { ShareProfileButton } from '@/components/talent/ShareProfileButton';
import { JobPreviewModal } from '@/components/shared/JobPreviewModal'; 
// import AICareerTab from '@/components/talent/AICareerTab'
import FloatingAIChat from '@/components/talent/FloatingAIChat';
interface TalentProfile {
  id: string;
  fullName: string;
  email: string;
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
  hourlyRate?: string;
  availability?: string;
  linkedinUrl?: string;
  dribbbleUrl?: string;
}
const BANK_CONFIGS = {
  NG: { country: 'Nigeria', countryCode: 'NG', currency: 'NGN', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  KE: { country: 'Kenya', countryCode: 'KE', currency: 'KES', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  GH: { country: 'Ghana', countryCode: 'GH', currency: 'GHS', requiresSwift: false, requiresBranchCode: false, requiresBankCode: true, provider: 'flutterwave' },
  ZA: { country: 'South Africa', countryCode: 'ZA', currency: 'ZAR', requiresSwift: false, requiresBranchCode: true, requiresBankCode: true, provider: 'flutterwave' },
};


function TalentDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<TalentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    checkAuthAndLoadProfile();
  }, []);

  const checkAuthAndLoadProfile = async () => {
    const session = getUserSession();
    const storedEmail = typeof window !== 'undefined' ? localStorage.getItem('taaphire_user_email') : null;
    const pendingEmail = typeof window !== 'undefined' ? localStorage.getItem('taaphire_pending_email') : null;

    if (pendingEmail && !session && !storedEmail) {
      router.push(`/auth/register?email=${encodeURIComponent(pendingEmail)}`);
      return;
    }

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

  const isFullyVerified = profile?.idVerificationStatus === 'APPROVED' && profile?.livenessVerificationStatus === 'APPROVED';

  if (isLoggingOut) {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] flex items-center justify-center"
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488] mx-auto mb-4"></div>
          <p className="text-[#111827] dark:text-white font-medium">Signing out...</p>
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#0D9488] border-t-transparent mx-auto mb-4"></div>
          <p className="text-[#111827] dark:text-white font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] flex items-center justify-center">
        <div className="text-center p-6 max-w-md">
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-4 mb-4">
            <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => window.location.reload()} className="text-[#0D9488] hover:underline font-medium">Try Again</button>
            <Link href="/talent/signup" className="text-[#0D9488] hover:underline font-medium">Go to Signup</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] flex items-center justify-center">
        <div className="text-center p-6">
          <p className="text-[#6B7280] dark:text-gray-400 mb-4">No profile found</p>
          <Link href="/talent/signup" className="text-[#0D9488] hover:underline font-semibold">Complete Signup</Link>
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
            <div className="flex items-center gap-3 md:gap-4">
              <div className="flex items-center gap-2">
                {isFullyVerified ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                    <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm font-semibold text-green-700 dark:text-green-400">Verified</span>
                  </div>
                ) : (
                  <ProfileLevelBadge level={profile.profileLevel} size="sm" />
                )}
                
                <ShareProfileButton talentId={profile.id} fullName={profile.fullName || 'Talent'} />
              </div>
              
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">{profile.fullName || 'Talent'}</p>
                  <p className="text-xs text-[#6B7280] dark:text-gray-400">{profile.email}</p>
                </div>
                {profile.profilePhoto ? (
                  <img src={profile.profilePhoto} alt="Profile" className="w-10 h-10 rounded-full object-cover border-2 border-[#0D9488]" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#0D9488] flex items-center justify-center text-white font-bold text-lg">
                    {profile.fullName?.charAt(0) || 'T'}
                  </div>
                )}
              </div>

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

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'discover', label: 'Discover' },
              { id: 'matches', label: 'Matches' },
              { id: 'messages', label: 'Messages' },
              { id: 'interviews', label: 'Interviews' },
              { id: 'contracts', label: 'Contracts' },
              { id: 'payments', label: 'Payments' },
              // { id: 'ai-career', label: 'AI Career' },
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">Profile Completion</p>
                    <p className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mt-1">{profile.completionPercentage}%</p>
                  </div>
                  <div className="w-12 h-12 bg-[#CCFBF1] dark:bg-[#0D9488]/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                </div>
                <div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-[#0D9488] h-2 rounded-full transition-all duration-500" style={{ width: `${profile.completionPercentage}%` }} />
                </div>
              </div>

              <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">Trust Score</p>
                    <p className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mt-1">{profile.trustScore}/100</p>
                  </div>
                  <div className="w-12 h-12 bg-[#F3F4F6] dark:bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-[#6B7280] dark:text-gray-400">
                    <span>Identity Verification</span>
                    <span>{profile.idVerificationScore || 0}/50</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div className="bg-[#F97316] h-1.5 rounded-full transition-all" style={{ width: `${(profile.idVerificationScore || 0) * 2}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-[#6B7280] dark:text-gray-400">
                    <span>Work History & Reliability</span>
                    <span>{profile.workHistoryScore || 0}/50</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div className="bg-[#0D9488] h-1.5 rounded-full transition-all" style={{ width: `${(profile.workHistoryScore || 0) * 2}%` }} />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">AI Match Score</p>
                    <p className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mt-1">{profile.aiMatchScore ? Math.round(profile.aiMatchScore * 100) : 0}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400">Portfolio Projects</p>
                    <p className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mt-1">{profile.projects?.length || 0}</p>
                  </div>
                  <div className="w-12 h-12 bg-[#FBBF24]/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#FBBF24]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                  </div>
                </div>
                <Link href="/talent/profile" className="text-xs text-[#0D9488] hover:underline mt-4 inline-block font-medium">Manage projects →</Link>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] rounded-2xl p-6 md:p-8 text-white shadow-lg">
              <h2 className="text-xl md:text-2xl font-display font-bold mb-3">Ready to start your global journey? 🚀</h2>
              <p className="text-white/90 mb-6 max-w-2xl text-sm md:text-base">
                Complete your profile verification to unlock access to verified job opportunities, compliant EOR contracts, and multi-currency payouts.
              </p>
              <div className="flex flex-wrap gap-3 md:gap-4">
                <Link href="/talent/profile">
                  <Button className="bg-white text-[#0D9488] hover:bg-gray-100 font-semibold px-6">Complete Verification</Button>
                </Link>
                <Button variant="outline" className="border-white text-white hover:bg-white/10 font-semibold px-6" onClick={() => setActiveTab('discover')}>Discover Jobs</Button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Next Steps</h3>
                <div className="space-y-3">
                  {profile.verificationStatus !== 'APPROVED' && (
                    <div className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-900/50">
                      <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      <div>
                        <p className="font-medium text-[#111827] dark:text-white text-sm">Get Verified</p>
                        <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">Upload Government ID + Liveness check to earn 50 Trust Points</p>
                      </div>
                    </div>
                  )}
                  {profile.completionPercentage < 100 && (
                    <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-900/50">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                      <div>
                        <p className="font-medium text-[#111827] dark:text-white text-sm">Complete Profile</p>
                        <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">Add bio and projects to increase visibility</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-900/50">
                    <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                    <div>
                      <p className="font-medium text-[#111827] dark:text-white text-sm">Set Up Payout</p>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">Configure your multi-currency account for seamless pay</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white">Your Skills</h3>
                  <Link href="/talent/profile" className="text-xs text-[#0D9488] hover:underline font-medium">Edit</Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.skills && profile.skills.length > 0 ? (
                    profile.skills.map((skill, index) => (
                      <span key={index} className="px-3 py-1.5 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium rounded-full border border-[#0D9488]/10">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-[#6B7280] dark:text-gray-400 italic">No skills added yet</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'discover' && <DiscoverTab profile={profile} />}
        {activeTab === 'matches' && <MatchesTab profile={profile} />}
        {activeTab === 'messages' && <MessagesTab profile={profile} />}
        {activeTab === 'interviews' && <InterviewsTab profile={profile} />}
        {activeTab === 'contracts' && <ContractsTab profile={profile} />}
        
        {/* ✅ Correctly calls the fully-featured component defined below */}
        {activeTab === 'payments' && <TalentPaymentsTab profile={profile} />}
        {/* {activeTab === 'ai-career' && <AICareerTab profile={profile} />} */}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Profile Details</h2>
              <div className="flex gap-3">
                <ShareProfileButton talentId={profile.id} fullName={profile.fullName || 'Talent'} />
                <Link href="/talent/profile">
                  <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit Full Profile
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">About</h3>
                  <p className="text-[#374151] dark:text-gray-300 whitespace-pre-wrap">
                    {profile.bio || 'No bio provided yet.'}
                  </p>
                </div>

                <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Work Preferences</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400 uppercase tracking-wider">Expected Rate</p>
                      <p className="font-semibold text-[#111827] dark:text-white">{profile.hourlyRate || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B7280] dark:text-gray-400 uppercase tracking-wider">Availability</p>
                      <p className="font-semibold text-[#111827] dark:text-white capitalize">{profile.availability?.toLowerCase().replace('_', ' ') || 'Not specified'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Links</h3>
                  <div className="space-y-3">
                    {profile.linkedinUrl ? (
                      <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#0D9488] hover:underline">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                        LinkedIn Profile
                      </a>
                    ) : <p className="text-sm text-gray-400 italic">No LinkedIn added</p>}
                    
                    {profile.dribbbleUrl ? (
                      <a href={profile.dribbbleUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#0D9488] hover:underline">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.628 0-12 5.373-12 12s5.372 12 12 12 12-5.373 12-12-5.372-12-12-12zm9.885 11.441c-2.575-.422-4.943-.445-7.103-.073-.244-.563-.497-1.125-.767-1.68 2.31-1 4.165-2.358 5.548-4.082 1.35 1.594 2.197 3.619 2.322 5.835zm-3.842-7.282c-1.205 1.554-2.868 2.783-4.986 3.68-1.016-1.861-2.178-3.676-3.488-5.438.779-.197 1.591-.314 2.431-.314 2.275 0 4.368.779 6.043 2.072zm-10.516-.993c1.331 1.742 2.511 3.538 3.537 5.381-2.43.715-5.331 1.082-8.684 1.105.692-2.835 2.601-5.193 5.147-6.486zm-5.44 8.834l.013-.256c3.849-.005 7.169-.448 9.95-1.322.233.475.456.952.67 1.432-3.38 1.057-6.165 3.222-8.337 6.48-1.432-1.719-2.296-3.927-2.296-6.334zm3.829 7.81c1.969-3.088 4.482-5.098 7.598-6.027.928 2.42 1.609 4.91 2.043 7.46-3.349 1.291-6.953.666-9.641-1.433zm11.586.43c-.438-2.353-1.08-4.653-1.92-6.897 1.876-.265 3.94-.196 6.199.196-.437 2.786-2.028 5.192-4.279 6.701z"/></svg>
                        Dribbble / Portfolio
                      </a>
                    ) : <p className="text-sm text-gray-400 italic">No Portfolio added</p>}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <span key={index} className="px-3 py-1.5 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium rounded-full border border-[#0D9488]/10">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-[#6B7280] dark:text-gray-400 italic">No skills added</p>
                    )}
                  </div>
                </div>

                <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Projects ({profile.projects?.length || 0})</h3>
                  <div className="space-y-3">
                    {profile.projects && profile.projects.length > 0 ? (
                      profile.projects.map((project: any, idx: number) => (
                        <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                          <p className="font-semibold text-[#111827] dark:text-white text-sm">{project.title}</p>
                          {project.projectUrl && (
                            <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#0D9488] hover:underline">View Project →</a>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-[#6B7280] dark:text-gray-400 italic">No projects added</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
      <FloatingAIChat profile={profile} />
    </div>
  );
}

function DiscoverTab({ profile }: { profile: any }) {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [passedCards, setPassedCards] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`taaphire_passed_jobs_${profile.id}`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [showPassedModal, setShowPassedModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  useEffect(() => {
    fetchDiscoverJobs();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`taaphire_passed_jobs_${profile.id}`, JSON.stringify(passedCards));
    }
  }, [passedCards, profile.id]);

  const fetchDiscoverJobs = async () => {
    try {
      // ✅ FIX 1: Pass talentId so the backend can filter out already swiped jobs
      const res = await fetch(`/api/talent/discover?talentId=${profile.id}`);
      const data = await res.json();
      if (data.jobs) {
        const jobsWithScores = data.jobs.map((job: any) => {
          const profileSkills = (profile.skills || []).map((s: string) => s.toLowerCase());
          const jobSkills = (job.skills || []).map((s: string) => s.toLowerCase());
          
          const matched = jobSkills.filter((skill: string) => 
            profileSkills.some((pSkill: string) => pSkill.includes(skill) || skill.includes(pSkill))
          );
          
          const score = jobSkills.length > 0 
            ? Math.round((matched.length / jobSkills.length) * 100) 
            : 0;

          return { ...job, matchScore: score };
        });
        setCards(jobsWithScores);
      }
    } catch (error) {
      console.error('Failed to fetch real jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (direction: 'left' | 'right' | 'up' | 'down') => {
    const swipedCard = cards[0];
    if (!swipedCard) return;

    // ✅ FIX 2: Prevent duplicate keys in passedCards array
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
          roleBriefId: swipedCard.id,
          action: direction.toUpperCase(),
        }),
      });
    } catch (error) {
      console.error('Failed to record swipe:', error);
    }

    setCards((prev) => prev.slice(1));
  };

  // ✅ FIX 3: Prevent duplicate keys when restoring a card to the active deck
  const handleRestoreCard = (restoredCard: any) => {
    setPassedCards(prev => prev.filter(c => c.id !== restoredCard.id));
    setCards(prev => {
      if (prev.some(c => c.id === restoredCard.id)) return prev;
      return [restoredCard, ...prev];
    });
  };

  const handleViewJob = (job: any) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Discover Jobs</h2>
          <p className="text-sm text-[#6B7280] dark:text-gray-400">
            {cards.length > 0 ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                {cards.length} {cards.length === 1 ? 'job' : 'jobs'} available to swipe
              </span>
            ) : (
              'No more recommendations right now.'
            )}
          </p>
        </div>
        
        {passedCards.length > 0 && (
          <Button 
            variant="outline" 
            onClick={() => setShowPassedModal(true)} 
            className="border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Passed ({passedCards.length})
          </Button>
        )}
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No more recommendations</h3>
          <p className="text-[#6B7280] dark:text-gray-400">Check back later for new opportunities!</p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="relative w-full max-w-md h-[520px]">
            {cards.slice(0, 3).reverse().map((card, index) => {
              const realIndex = cards.length - 1 - index;
              const offset = (2 - realIndex) * 8;
              const rotation = (2 - realIndex) * 4;
              
              return (
                <div 
                  key={card.id} 
                  className="absolute inset-0 transition-transform duration-300"
                  style={{ 
                    transform: `translateY(${offset}px) rotate(${rotation}deg)`,
                    zIndex: realIndex 
                  }}
                >
                  <SwipeCard 
                    card={card} 
                    onSwipe={handleSwipe} 
                    onViewDetails={() => handleViewJob(card)}
                    type="job" 
                  />
                </div>
              );
            })}
          </div>
          
          <div className="flex gap-6 mt-8">
            <button 
              onClick={() => handleSwipe('left')} 
              className="p-4 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors shadow-sm"
              aria-label="Pass"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <button 
              onClick={() => handleSwipe('right')} 
              className="p-4 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors shadow-sm"
              aria-label="Like"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
          </div>
        </div>
      )}

      <JobPreviewModal job={selectedJob} isOpen={isJobModalOpen} onClose={() => setIsJobModalOpen(false)} />

      {showPassedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827] dark:text-white">Passed Jobs</h3>
              <button onClick={() => setShowPassedModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-4 space-y-3">
              {passedCards.map((card) => (
                <div key={card.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                  <div className="flex-1 pr-4">
                    <button onClick={() => { handleViewJob(card); setShowPassedModal(false); }} className="font-semibold text-[#111827] dark:text-white hover:text-[#0D9488] hover:underline text-left flex items-center gap-2 group">
                      {card.title}
                      <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </button>
                    <p className="text-xs text-[#6B7280] dark:text-gray-400">{card.description}</p>
                  </div>
                  <Button size="sm" onClick={() => handleRestoreCard(card)} className="bg-[#0D9488] hover:bg-[#0F766E] text-white whitespace-nowrap">
                    Restore
                  </Button>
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
  
  // State for the Job Preview Modal
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (profile?.id) {
      fetchMatches();
    }
  }, [profile?.id]);

  const fetchMatches = async () => {
    try {
      const res = await fetch(`/api/talent/matches?talentId=${profile.id}`);
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (err) {
      console.error('Failed to fetch matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewJob = (job: any) => {
    if (job) {
      setSelectedJob(job);
      setIsModalOpen(true);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }} 
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Your Matches</h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
          You and the employer have both swiped right. Start a conversation to finalize the hire!
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No matches yet</h3>
          <p className="text-[#6B7280] dark:text-gray-400">Keep swiping on the Discover tab to find your perfect role!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {matches.map((match: any) => (
            <div 
              key={match.id} 
              className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* ✅ CLICKABLE JOB TITLE FOR PREVIEW */}
                  <button
                    onClick={() => handleViewJob(match.roleBrief)}
                    className="font-semibold text-lg text-[#111827] dark:text-white hover:text-[#0D9488] dark:hover:text-[#2DD4BF] hover:underline text-left transition-colors flex items-center gap-2 group"
                  >
                    {match.roleBrief?.title || 'Untitled Role'}
                    <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                  
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
                    {match.employer?.companyName || 'Company'} • Matched {new Date(match.createdAt).toLocaleDateString()}
                  </p>
                  
                  {/* Quick Job Details Preview */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="px-2 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs rounded-full font-medium">
                      {match.roleBrief?.employmentType?.replace('_', ' ') || 'Contract'}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded-full font-medium">
                      {match.roleBrief?.country || 'Remote'}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <Link href={`/talent/messages?matchId=${match.id}`}>
                  <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white whitespace-nowrap">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Message
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Job Preview Modal */}
      <JobPreviewModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </motion.div>
  );
}
function MessagesTab({ profile }: { profile: any }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
        <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-2">Messages</h3>
        <p className="text-[#6B7280] dark:text-gray-400">Real-time chat interface will be rendered here.</p>
      </div>
    </motion.div>
  );
}
function InterviewsTab({ profile }: { profile: any }) {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const res = await fetch(`/api/interviews?userId=${profile.id}&userType=talent`);
      const data = await res.json();
      setInterviews(data.interviews || []);
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewJob = (job: any) => {
    setSelectedJob(job);
    setIsJobModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">My Interviews</h2>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">View your upcoming and past interviews</p>
      </div>

      {interviews.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <div className="text-5xl mb-4">📅</div>
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No interviews scheduled</h3>
          <p className="text-[#6B7280] dark:text-gray-400">When employers schedule interviews with you, they will appear here</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {interviews.map((interview) => (
            <div key={interview.id} className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Clickable Job Title */}
                  <button
                    onClick={() => handleViewJob(interview.roleBrief)}
                    className="text-lg font-semibold text-[#0D9488] hover:underline flex items-center gap-2 mb-2"
                  >
                    {interview.roleBrief?.title || 'Interview'}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                  
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-3">
                    with {interview.match?.employer?.companyName || 'Employer'}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white">
                      <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{new Date(interview.date).toLocaleDateString()} at {interview.time} ({interview.timezone})</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white">
                      <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{interview.duration} minutes</span>
                    </div>
                    {interview.meetingLink && (
                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] hover:underline">
                          Join Meeting
                        </a>
                      </div>
                    )}
                  </div>

                  {interview.notes && (
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-900/50">
                      <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">Preparation Notes:</p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">{interview.notes}</p>
                    </div>
                  )}
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  interview.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                  interview.status === 'CONFIRMED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  interview.status === 'COMPLETED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {interview.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <JobPreviewModal
        job={selectedJob}
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
      />
    </motion.div>
  );
}
function ContractsTab({ profile }: { profile: any }) {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.id) {
      fetchContracts();
    }
  }, [profile?.id]);

  const fetchContracts = async () => {
    try {
      const res = await fetch(`/api/contracts?userId=${profile.id}&userType=talent&status=ALL`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOffer = async (contractId: string) => {
    if (!confirm('Are you sure you want to accept this contract? This will activate it.')) return;
    
    setActionLoading(contractId);
    try {
      const res = await fetch('/api/contracts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          status: 'ACTIVE',
          userId: profile.id,
          userName: profile.fullName,
          userRole: 'TALENT',
          description: 'CONTRACT_ACCEPTED'
        }),
      });
      
      if (res.ok) {
        alert('Contract accepted! You can now start working.');
        fetchContracts(); // Refresh list
      }
    } catch (error) {
      console.error('Failed to accept contract:', error);
    } finally {
      setActionLoading(null);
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
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">My Contracts</h2>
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

            return (
              <div key={contract.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488]/50 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                        contract.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        contract.status === 'PENDING_ACCEPTANCE' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        contract.status === 'COMPLETED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {contract.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-[#6B7280] dark:text-gray-500">
                        {new Date(contract.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-white">{contract.roleBrief?.title || 'Contract'}</h3>
                    <p className="text-[#6B7280] dark:text-gray-400">{contract.employer?.companyName || 'Employer'}</p>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">Start: {new Date(contract.startDate).toLocaleDateString()}</p>
                    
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
                  
                  <div className="flex flex-col gap-2 min-w-[160px]">
                    {contract.status === 'PENDING_ACCEPTANCE' && (
                      <Button 
                        onClick={() => handleAcceptOffer(contract.id)} 
                        disabled={actionLoading === contract.id}
                        className="bg-[#0D9488] hover:bg-[#0F766E] text-white w-full"
                      >
                        {actionLoading === contract.id ? 'Processing...' : 'Accept Offer'}
                      </Button>
                    )}
                    
                    {(contract.status === 'ACTIVE' || contract.status === 'COMPLETED') && (
                      <Button 
                        onClick={() => router.push(`/talent/contracts/${contract.id}`)} 
                        className="bg-[#0D9488] hover:bg-[#0F766E] text-white w-full"
                      >
                        Open Workspace
                      </Button>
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
  const [stats, setStats] = useState({
    thisMonth: 0,
    lastMonth: 0,
    allTime: 0,
    pending: 0,
    availableBalance: 0,
  });
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);
  
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [showAddBankModal, setShowAddBankModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<number | ''>('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');

  useEffect(() => {
    if (profile?.id) {
      fetchPaymentData();
      fetchBankAccounts();
    }
  }, [profile?.id]);

const fetchPaymentData = async () => {
  try {
    // Fetch all payouts for this talent
    const res = await fetch(`/api/payouts?talentId=${profile.id}`);
    const data = await res.json();
    const allPayouts = data.payouts || [];
    setPayouts(allPayouts);

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    let thisMonth = 0;
    let lastMonth = 0;
    let allTime = 0;
    let pending = 0;
    let withdrawableBalance = 0; // ✅ Track withdrawable amount

    allPayouts.forEach((payout: any) => {
      const amount = payout.amount || 0;
      const createdAt = new Date(payout.createdAt);

      if (payout.status === 'COMPLETED') {
        // Already withdrawn - count for stats only
        allTime += amount;
        if (createdAt >= thisMonthStart) thisMonth += amount;
        if (createdAt >= lastMonthStart && createdAt <= lastMonthEnd) lastMonth += amount;
      } else if (payout.status === 'PENDING' || payout.status === 'PROCESSING') {
        // Released by employer but not yet withdrawn - ADD TO WITHDRAWABLE
        pending += amount;
        withdrawableBalance += amount; // ✅ This is what shows in the balance
      }
    });

    console.log('💰 Withdrawable Balance:', withdrawableBalance);
    console.log('⏳ Pending:', pending);
    
    setStats({ 
      thisMonth, 
      lastMonth, 
      allTime, 
      pending, 
      availableBalance: withdrawableBalance // ✅ Set the withdrawable balance
    });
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
        if (defaultAccount) {
          setSelectedAccountId(defaultAccount.id);
        } else if (accounts.length > 0) {
          setSelectedAccountId(accounts[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch bank accounts:', error);
    }
  };

  const handleWithdraw = async () => {
    const amount = Number(withdrawAmount);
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

    const fee = amount * 0.01;
    const netAmount = amount - fee;

    if (!confirm(`Withdraw $${netAmount.toFixed(2)} (Fee: $${fee.toFixed(2)}) to your bank account?`)) return;

    setWithdrawing(true);
    try {
      const res = await fetch('/api/talent/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          talentId: profile.id,
          amount,
          fee,
          netAmount,
          bankAccountId: selectedAccountId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to process withdrawal');
      } else {
        alert('Withdrawal request submitted successfully! Funds are being processed.');
        setWithdrawAmount('');
        setShowWithdrawForm(false);
        await fetchPaymentData();
      }
    } catch (error: any) {
      console.error('Withdrawal error:', error);
      alert(error.message || 'Failed to process withdrawal');
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  const upcomingPayouts = payouts.filter((p: any) => p.status === 'PENDING' || p.status === 'PROCESSING');
  const payoutHistory = payouts.filter((p: any) => p.status === 'COMPLETED' || p.status === 'FAILED');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Earnings Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-2xl p-6">
          <p className="text-sm text-green-300 mb-1">This Month</p>
          <p className="text-3xl font-bold text-green-400">${stats.thisMonth.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 rounded-2xl p-6">
          <p className="text-sm text-blue-300 mb-1">Last Month</p>
          <p className="text-3xl font-bold text-blue-400">${stats.lastMonth.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30 rounded-2xl p-6">
          <p className="text-sm text-purple-300 mb-1">All Time</p>
          <p className="text-3xl font-bold text-purple-400">${stats.allTime.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border border-yellow-500/30 rounded-2xl p-6">
          <p className="text-sm text-yellow-300 mb-1">Pending</p>
          <p className="text-3xl font-bold text-yellow-400">${stats.pending.toLocaleString()}</p>
        </div>
      </div>

      {/* Withdraw Funds Section */}
      <div className="space-y-6">
        <div className="relative overflow-hidden bg-[#0D9488]/20 border border-[#0D9488]/30 rounded-2xl p-6 shadow-lg">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#0D9488]/20 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D9488]/30 border border-[#0D9488]/40">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#2DD4BF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-2.21 0-4 1.343-4 3s1.79 3 4 3 4 1.343 4 3-1.79 3-4 3m0-12V5m0 14v-3m0-11a9 9 0 110 18 9 9 0 010-18z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Available for Withdrawal</h3>
                  <p className="text-sm text-gray-400">Funds ready to be withdrawn</p>
                </div>
              </div>

              <div className="mt-4 inline-flex min-w-[260px] flex-col rounded-xl border border-white/10 bg-black/20 px-5 py-4">
                <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Withdrawable Balance</span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold tracking-tight text-white">
                    ${stats.availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-sm font-semibold text-[#2DD4BF]">USD</span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-gray-400">
                <span className="h-2 w-2 rounded-full bg-[#2DD4BF] shadow-[0_0_8px_rgba(45,212,191,0.8)]" />
                Available to withdraw
              </div>
            </div>

            <div className="flex-shrink-0">
              <Button
                onClick={() => setShowWithdrawForm(!showWithdrawForm)}
                disabled={withdrawing || stats.availableBalance <= 0}
                className="w-full lg:w-auto bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 rounded-xl font-semibold shadow-lg shadow-[#0D9488]/20 transition-all hover:scale-[1.02]"
              >
                <span className="flex items-center gap-2">
                  {showWithdrawForm ? 'Cancel' : 'Withdraw Now'}
                  {!showWithdrawForm && (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  )}
                </span>
              </Button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showWithdrawForm && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              exit={{ opacity: 0, height: 0 }}
              className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[#111827] dark:text-white">Withdrawal Details</h3>
                <Button onClick={() => setShowAddBankModal(true)} variant="outline" size="sm" className="border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10">
                  + Add Bank Account
                </Button>
              </div>

              {bankAccounts.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                  <p className="text-[#6B7280] dark:text-gray-400 mb-3">No bank accounts added yet.</p>
                  <Button onClick={() => setShowAddBankModal(true)} className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                    Add Your First Bank Account
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-[#111827] dark:text-white mb-1 block">Destination Bank</label>
                      <select value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)} className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white">
                        {bankAccounts.map((acc: any) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.bankName} (****{acc.accountNumber?.slice(-4)}) - {acc.currency} {acc.isDefault ? '(Default)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-[#111827] dark:text-white mb-1 block">Withdrawal Amount ($)</label>
                      <input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value === '' ? '' : Number(e.target.value))} placeholder="0.00" className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white" max={stats.availableBalance} min={0} step="0.01" />
                    </div>
                  </div>

                  {Number(withdrawAmount) > 0 && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Withdrawal Amount</span>
                        <span className="font-medium text-[#111827] dark:text-white">${Number(withdrawAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Processing Fee (1%)</span>
                        <span className="font-medium text-red-600 dark:text-red-400">-${(Number(withdrawAmount) * 0.01).toFixed(2)}</span>
                      </div>
                      <div className="border-t border-blue-200 dark:border-blue-800 pt-2 flex justify-between">
                        <span className="font-bold text-[#111827] dark:text-white">Net Amount to Bank</span>
                        <span className="font-bold text-[#0D9488]">${(Number(withdrawAmount) * 0.99).toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <Button onClick={handleWithdraw} disabled={withdrawing || !withdrawAmount || Number(withdrawAmount) <= 0 || Number(withdrawAmount) > stats.availableBalance} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 text-lg font-semibold">
                    {withdrawing ? <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Processing Withdrawal...</span> : 'Confirm Withdrawal'}
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Payment Schedule */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-bold text-[#111827] dark:text-white">Payment Schedule</h3>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-800">
          {upcomingPayouts.length > 0 ? (
            upcomingPayouts.map((payout: any) => (
              <div key={payout.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50">
                <div>
                  <p className="font-medium text-[#111827] dark:text-white">{payout.contract?.roleBrief?.title || 'Contract Payment'}</p>
                  <p className="text-sm text-gray-500">{payout.contract?.employer?.companyName || 'Employer'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#0D9488]">{payout.currency || 'USD'} {payout.amount.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${payout.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                    {payout.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">No upcoming payments</div>
          )}
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-bold text-[#111827] dark:text-white">Payment History</h3>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-800">
          {payoutHistory.length > 0 ? (
            payoutHistory.map((payout: any) => (
              <div key={payout.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50">
                <div>
                  <p className="font-medium text-[#111827] dark:text-white">{payout.contract?.roleBrief?.title || 'Contract Payment'}</p>
                  <p className="text-sm text-gray-500">{new Date(payout.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${payout.status === 'COMPLETED' ? 'text-green-600' : 'text-red-600'}`}>
                    {payout.status === 'COMPLETED' ? '+' : '-'}{payout.currency || 'USD'} {payout.amount.toLocaleString()}
                  </p>
                  <span className={`text-xs px-2 py-1 rounded-full ${payout.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {payout.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">No payment history yet</div>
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
      if (res.ok) {
        onSuccess();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save bank account');
      }
    } catch (error) {
      alert('An error occurred while saving the bank account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 max-w-md w-full border border-gray-200 dark:border-gray-800 shadow-2xl">
        <h3 className="text-xl font-bold mb-4 text-[#111827] dark:text-white">Add Bank Account</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#111827] dark:text-white">Country</label>
            <select className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700 dark:text-white" value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
              {Object.entries(BANK_CONFIGS).map(([code, cfg]) => (
                <option key={code} value={code}>{cfg.country} ({cfg.currency})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-[#111827] dark:text-white">Bank Name</label>
            <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700 dark:text-white" value={formData.bankName} onChange={(e) => setFormData({...formData, bankName: e.target.value})} />
          </div>
          <div>
            <label className="text-sm font-medium text-[#111827] dark:text-white">Account Number</label>
            <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700 dark:text-white" value={formData.accountNumber} onChange={(e) => setFormData({...formData, accountNumber: e.target.value})} />
          </div>
          <div>
            <label className="text-sm font-medium text-[#111827] dark:text-white">Account Holder Name</label>
            <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700 dark:text-white" value={formData.accountName} onChange={(e) => setFormData({...formData, accountName: e.target.value})} />
          </div>
          {config.requiresBankCode && (
            <div>
              <label className="text-sm font-medium text-[#111827] dark:text-white">Bank Code</label>
              <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700 dark:text-white" value={formData.bankCode} onChange={(e) => setFormData({...formData, bankCode: e.target.value})} />
            </div>
          )}
          {config.requiresSwift && (
            <div>
              <label className="text-sm font-medium text-[#111827] dark:text-white">SWIFT / BIC Code</label>
              <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700 dark:text-white" value={formData.swiftCode} onChange={(e) => setFormData({...formData, swiftCode: e.target.value})} />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-[#111827] dark:text-white cursor-pointer">
            <input type="checkbox" className="rounded border-gray-300 text-[#0D9488]" checked={formData.isDefault} onChange={(e) => setFormData({...formData, isDefault: e.target.checked})} />
            Set as default withdrawal account
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 border rounded-lg dark:border-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-[#0D9488] text-white rounded-lg hover:bg-[#0F766E] disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TalentDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    }>
      <TalentDashboardContent />
    </Suspense>
  );
}