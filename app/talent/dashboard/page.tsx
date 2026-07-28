'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ProfileLevelBadge } from '@/components/talent/ProfileLevelBadge';
import { Button } from '@/components/ui/button';
import { getUserSession } from '@/lib/auth';
import { Logo } from '@/components/shared/Logo';

interface TalentProfile {
  id: string;
  fullName: string;
  email: string;
  profileLevel: string;
  completionPercentage: number;
  isVerified: boolean;
  verificationStatus: string;
  idVerificationStatus?: string;       // ADDED
  livenessVerificationStatus?: string; // ADDED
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

  // REMOVED ALERT: Smooth logout with fade out, then redirect to login
  const handleLogout = () => {
    setIsLoggingOut(true);
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    setTimeout(() => {
      router.push('/auth/login');
    }, 500);
  };

  // Check if fully verified for dynamic badge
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
              {/* ENHANCED: More visible Back to Website button */}
              <Link href="/" className="hidden md:flex items-center gap-2 text-lg font-bold text-[#0D9488] hover:text-[#0F766E] dark:text-[#2DD4BF] dark:hover:text-[#14B8A6] transition-all group">
                <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Website
              </Link>
            </div>
            <div className="flex items-center gap-3 md:gap-4">
              
              {/* DYNAMIC VERIFIED BADGE */}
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

              {/* ENHANCED: More visible Logout button, NO ALERT */}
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
          <nav className="flex gap-6 md:gap-8 overflow-x-auto no-scrollbar">
            {['overview', 'browse-jobs', 'contracts', 'payments', 'profile'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 font-medium text-sm capitalize whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'border-[#0D9488] text-[#0D9488]'
                    : 'border-transparent text-[#6B7280] dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {tab === 'browse-jobs' ? 'Browse Jobs' : tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        
        {/* OVERVIEW TAB (UNCHANGED) */}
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
                <Button variant="outline" className="border-white text-white hover:bg-white/10 font-semibold px-6" onClick={() => setActiveTab('browse-jobs')}>Browse Jobs</Button>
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

        {/* NEW: BROWSE JOBS TAB */}
        {activeTab === 'browse-jobs' && (
          <BrowseJobsTab />
        )}

        {/* CONTRACTS TAB (UNCHANGED) */}
        {activeTab === 'contracts' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* {/* <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-[#111827] dark:text-white">Active Employment Contract</h3>
                  <p className="text-sm text-[#6B7280] dark:text-gray-400">Issued by TaapHire EOR on behalf of your employer.</p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-sm font-semibold flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Active & Compliant
                </span>
              </div>
              
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl">
                  <p className="text-xs text-[#6B7280] dark:text-gray-400 uppercase tracking-wider mb-1">Start Date</p>
                  <p className="font-semibold text-[#111827] dark:text-white">August 1, 2026</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl">
                  <p className="text-xs text-[#6B7280] dark:text-gray-400 uppercase tracking-wider mb-1">Role</p>
                  <p className="font-semibold text-[#111827] dark:text-white">Senior Frontend Engineer</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl">
                  <p className="text-xs text-[#6B7280] dark:text-gray-400 uppercase tracking-wider mb-1">Gross Salary</p>
                  <p className="font-semibold text-[#111827] dark:text-white">$3,000.00 / month</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  Download Contract PDF
                </Button>
                <Button variant="outline" className="border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white">
                  View Statutory Benefits
                </Button>
              </div> 
            </div> */}
          </motion.div>
        )}

        {/* PAYMENTS TAB (UNCHANGED) */}
        {activeTab === 'payments' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="bg-gradient-to-r from-[#0D9488] to-[#0F766E] rounded-2xl p-6 md:p-8 text-white shadow-lg">
              <p className="text-white/80 text-sm font-medium mb-1">Available Balance</p>
              <h2 className="text-4xl font-display font-bold mb-4">$0.00 <span className="text-lg font-normal text-white/70">USD</span></h2>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-white text-[#0D9488] hover:bg-gray-100 font-semibold">Withdraw to Bank</Button>
                <Button variant="outline" className="border-white text-white hover:bg-white/10 font-semibold">View FX Rates</Button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                <h3 className="text-lg font-bold text-[#111827] dark:text-white">Pay History & Payslips</h3>
                <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full font-medium">Active</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-900/50 text-[#6B7280] dark:text-gray-400">
                    <tr>
                      <th className="px-6 py-4 font-medium">Date</th>
                      <th className="px-6 py-4 font-medium">Employer</th>
                      <th className="px-6 py-4 font-medium">Amount</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium text-right">Document</th>
                    </tr>
                  </thead>
                  {/* <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 text-[#111827] dark:text-white">Oct 28, 2026</td>
                      <td className="px-6 py-4 text-[#111827] dark:text-white font-medium">TechGlobal Inc.</td>
                      <td className="px-6 py-4 text-[#111827] dark:text-white font-mono">$2,450.00</td>
                      <td className="px-6 py-4"><span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-semibold">Completed</span></td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-[#0D9488] hover:underline text-xs font-medium flex items-center gap-1 ml-auto">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                          Payslip.pdf
                        </button>
                      </td>
                    </tr>
                  </tbody> */}
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* PROFILE TAB (UNCHANGED) */}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Profile Details</h2>
              <Link href="/talent/profile">
                <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  Edit Full Profile
                </Button>
              </Link>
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
    </div>
  );
}

// NEW COMPONENT: Browse Jobs Tab
function BrowseJobsTab() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No Jobs Available</h3>
        <p className="text-[#6B7280] dark:text-gray-400">Check back later for new opportunities</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#111827] dark:text-white">Available Jobs</h2>
        <span className="text-sm text-[#6B7280] dark:text-gray-400">{jobs.length} positions</span>
      </div>

      <div className="grid gap-6">
        {jobs.map((job) => (
          <div key={job.id} className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488] dark:hover:border-[#0D9488] transition-all hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-2">{job.title}</h3>
                <p className="text-[#6B7280] dark:text-gray-400 mb-4 line-clamp-2">{job.description}</p>
                
                <div className="flex flex-wrap gap-3 mb-4">
                  <span className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm rounded-full font-medium">
                    {job.employmentType}
                  </span>
                  <span className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm rounded-full font-medium">
                    {job.country}
                  </span>
                  <span className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm rounded-full font-medium">
                    {job.currency} {job.salaryMin} - {job.salaryMax}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {job.skills?.slice(0, 5).map((skill: string, idx: number) => (
                    <span key={idx} className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded-full">
                      {skill}
                    </span>
                  ))}
                  {job.skills?.length > 5 && (
                    <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded-full">
                      +{job.skills.length - 5} more
                    </span>
                  )}
                </div>
              </div>

              <div className="ml-6 flex-shrink-0 self-center">
                <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                  Apply Now
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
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