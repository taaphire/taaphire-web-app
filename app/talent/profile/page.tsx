'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from '@/components/ui/country-code-select';
import { SkillsMultiSelect } from '@/components/ui/skills-multi-select';
import { getUserSession } from '@/lib/auth';

interface Project {
  id?: string;
  title: string;
  description: string;
  projectUrl: string;
  skills: string[];
}

interface ProfileData {
  fullName: string;
  countryCode: string; // ✅ Added
  phone: string;       // ✅ Added
  country: string;
  bio: string;
  experience: string;
  seniorityLevel: string;
  availability: string;
  hourlyRate: string;
  linkedinUrl: string;
  dribbbleUrl: string;
  portfolioUrl: string;
  skills: string[];
  projects: Project[];
}

interface AccountData {
  username: string;
  email: string;
  password: string;
}

const AVAILABILITY_OPTIONS = [
  { value: 'AVAILABLE', label: 'Available Immediately' },
  { value: 'PART_TIME', label: 'Available Part-Time' },
  { value: 'FULL_TIME', label: 'Available Full-Time' },
  { value: 'UNAVAILABLE', label: 'Not Available Yet' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'ENTRY', label: 'Entry Level (0-1 year)' },
  { value: 'JUNIOR', label: 'Junior (1-2 years)' },
  { value: 'MID', label: 'Mid Level (2-4 years)' },
  { value: 'SENIOR', label: 'Senior (4-6 years)' },
  { value: 'LEAD', label: 'Lead (6-8 years)' },
  { value: 'EXPERT', label: 'Expert (8+ years)' },
];

export default function TalentProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');
  
  const [newProject, setNewProject] = useState<Project>({
    title: '',
    description: '',
    projectUrl: '',
    skills: [],
  });

const [data, setData] = useState<ProfileData>({
  fullName: '',
  countryCode: '+234', // ✅ Added default
  phone: '',           // ✅ Added
  country: '',
  bio: '',
  experience: '',
  seniorityLevel: '',
  availability: 'AVAILABLE',
  hourlyRate: '',
  linkedinUrl: '',
  dribbbleUrl: '',
  portfolioUrl: '',
  skills: [],
  projects: [],
});

  // ✅ NEW: Account data state
  const [accountData, setAccountData] = useState<AccountData>({
    username: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    findUserEmailAndLoadProfile();
  }, []);

  const findUserEmailAndLoadProfile = () => {
    const session = getUserSession();
    let email = '';

    if (session?.email) email = session.email;
    if (!email && typeof window !== 'undefined') {
      email = localStorage.getItem('taaphire_user_email') || '';
    }
    if (!email && typeof window !== 'undefined') {
      const pendingEmail = localStorage.getItem('taaphire_pending_email');
      if (pendingEmail) {
        email = pendingEmail;
        localStorage.setItem('taaphire_user_email', pendingEmail);
      }
    }

    if (!email) {
      setError('Unable to find your account. Please log in again.');
      setLoading(false);
      setTimeout(() => router.push('/auth/login?redirect=/talent/profile'), 3000);
      return;
    }

    setUserEmail(email);
    fetchProfile(email);
  };

  const fetchProfile = async (email: string) => {
    try {
      const res = await fetch(`/api/talent/profile?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const profile = await res.json();
        setData({
          fullName: profile.fullName || '',
          countryCode: profile.countryCode || '+234', 
          phone: profile.phone || '',
          country: profile.country || '',
          bio: profile.bio || '',
          experience: profile.experience || '',
          seniorityLevel: profile.seniorityLevel || '',
          availability: profile.availability || 'AVAILABLE',
          hourlyRate: profile.hourlyRate || '',
          linkedinUrl: profile.linkedinUrl || '',
          dribbbleUrl: profile.dribbbleUrl || '',
          portfolioUrl: profile.portfolioUrl || '',
          skills: profile.skills || [],
          projects: profile.projects || [],
        });
        // ✅ Populate account data from user relation
        if (profile.user) {
          setAccountData({
            username: profile.user.username || '',
            email: profile.user.email || email,
            password: '••••••••', // Masked by default
          });
        } else {
          setAccountData(prev => ({ ...prev, email }));
        }
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Failed to load profile');
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: keyof ProfileData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    setSuccess(false);
  };

  const addProject = () => {
    if (!newProject.title.trim()) return;
    setData(prev => ({
      ...prev,
      projects: [...prev.projects, { ...newProject, skills: newProject.skills.length > 0 ? newProject.skills : ['General'] }]
    }));
    setNewProject({ title: '', description: '', projectUrl: '', skills: [] });
  };

  const removeProject = (index: number) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  };

  // ✅ NEW: Handle password change
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPassword(true);
    setPasswordMessage(null);

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match' });
      setChangingPassword(false);
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters' });
      setChangingPassword(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to change password');

      setPasswordMessage({ type: 'success', text: 'Password updated successfully!' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => {
        setShowChangePassword(false);
        setPasswordMessage(null);
      }, 2000);
    } catch (err: any) {
      setPasswordMessage({ type: 'error', text: err.message });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!userEmail) {
      setError('Email not found. Please log in again.');
      setSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/talent/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, ...data }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update profile');
      }

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      setTimeout(() => {
        router.push('/talent/dashboard?tab=profile');
      }, 1500);
      
    } catch (err: any) {
      console.error('Save error:', err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488] mx-auto mb-4"></div>
          <p className="text-[#111827] dark:text-white">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/talent/dashboard" className="inline-flex items-center gap-2 text-sm text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488] mb-4 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-display font-bold text-[#111827] dark:text-white">Complete Your Profile</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-2">
            Fill in the details below to reach 100% completion and unlock verified job opportunities.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {success && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 rounded-lg text-green-600 dark:text-green-400 text-sm flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            Profile saved successfully! Redirecting to dashboard...
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* ✅ NEW: Section 0 - Account Information */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center text-sm font-bold">0</span>
              Account Information
            </h2>
            <div className="space-y-4">
              {/* Username - Read Only */}
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Username</label>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-[#0B1121] border border-gray-200 dark:border-gray-700 rounded-lg">
                  <span className="text-[#111827] dark:text-white font-medium">@{accountData.username}</span>
                  <span className="ml-auto text-xs text-[#6B7280] dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-2 py-1 rounded">Read-only</span>
                </div>
              </div>

              {/* Email - Read Only */}
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Email Address</label>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-[#0B1121] border border-gray-200 dark:border-gray-700 rounded-lg">
                  <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  <span className="text-[#111827] dark:text-white">{accountData.email}</span>
                  <span className="ml-auto text-xs text-[#6B7280] dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-2 py-1 rounded">Read-only</span>
                </div>
              </div>

              {/* Password - With View/Change */}
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Password</label>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-[#0B1121] border border-gray-200 dark:border-gray-700 rounded-lg">
                  <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  <span className="text-[#111827] dark:text-white font-mono tracking-wider">
                    {showPassword ? '••••••••' : '••••••••'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="ml-auto p-2 text-[#6B7280] hover:text-[#0D9488] transition-colors"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChangePassword(!showChangePassword)}
                    className="p-2 text-[#0D9488] hover:text-[#0F766E] transition-colors"
                    title="Change password"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                </div>

                {/* Change Password Form */}
                                {/* Change Password Section (No nested form) */}
                <AnimatePresence>
                  {showChangePassword && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 p-4 bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/30 rounded-lg"
                    >
                      <h4 className="font-semibold text-[#111827] dark:text-white mb-3">Change Password</h4>
                      <div className="space-y-3">
                        <Input
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                          placeholder="Current password"
                          className="bg-white dark:bg-[#0B1121]"
                        />
                        <Input
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                          placeholder="New password (min. 6 characters)"
                          className="bg-white dark:bg-[#0B1121]"
                        />
                        <Input
                          type="password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          placeholder="Confirm new password"
                          className="bg-white dark:bg-[#0B1121]"
                        />
                        {passwordMessage && (
                          <p className={`text-sm ${passwordMessage.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {passwordMessage.text}
                          </p>
                        )}
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            onClick={handlePasswordChange}
                            disabled={changingPassword}
                            className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
                          >
                            {changingPassword ? 'Updating...' : 'Update Password'}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setShowChangePassword(false);
                              setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                              setPasswordMessage(null);
                            }}
                            className="border-gray-300 dark:border-gray-700"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Section 1: Basic Info */}
                    <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center text-sm font-bold">1</span>
              Basic Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Full Name</label>
                <Input 
                  value={data.fullName} 
                  onChange={(e) => updateField('fullName', e.target.value)} 
                  placeholder="Amara Okafor" 
                  className="bg-white dark:bg-[#0B1121]" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Country of Residence</label>
                <CountryCodeSelect
                  value={data.country}
                  onChange={(code) => updateField('country', code)}
                  className="w-full bg-white dark:bg-[#0B1121]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Phone Number</label>
                <div className="flex gap-2">
                  {/* <CountryCodeSelect
                    value={data.countryCode}
                    onChange={(code) => updateField('countryCode', code)}
                    className="w-[110px] bg-white dark:bg-[#0B1121]"
                  /> */}
                  <Input
                    type="tel"
                    value={data.phone}
                    onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, ''))}
                    placeholder="8012345678"
                    className="flex-1 bg-white dark:bg-[#0B1121]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Professional Details */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-sm">
              <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center text-sm font-bold">2</span>
                Professional Details
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Professional Bio</label>
                  <textarea
                    value={data.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    rows={4}
                    placeholder="Tell employers about your experience, what you're passionate about, and the type of work you're looking for..."
                    className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white resize-none"
                  />
                </div>
                
                {/* ✅ UPDATED: 3-column grid for desktop, 1-column for mobile */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Experience Level</label>
                    <select value={data.experience} onChange={(e) => updateField('experience', e.target.value)} className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white">
                      <option value="">Select level...</option>
                      {EXPERIENCE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Availability</label>
                    <select value={data.availability} onChange={(e) => updateField('availability', e.target.value)} className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white">
                      {AVAILABILITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Expected Hourly Rate (USD)</label>
                    <Input value={data.hourlyRate} onChange={(e) => updateField('hourlyRate', e.target.value)} placeholder="e.g., 25" className="bg-white dark:bg-[#0B1121]" />
                  </div>
                </div>
              </div>
            </div>

          {/* Section 3: Skills & Links */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center text-sm font-bold">3</span>
              Skills & Links
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Your Skills <span className="text-red-500">*</span></label>
                <SkillsMultiSelect
                  value={data.skills}
                  onChange={(skills) => updateField('skills', skills)}
                  audience="talent"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">LinkedIn URL</label>
                  <Input value={data.linkedinUrl} onChange={(e) => updateField('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/..." className="bg-white dark:bg-[#0B1121]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Dribbble / Behance</label>
                  <Input value={data.dribbbleUrl} onChange={(e) => updateField('dribbbleUrl', e.target.value)} placeholder="https://dribbble.com/..." className="bg-white dark:bg-[#0B1121]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Portfolio / GitHub</label>
                  <Input value={data.portfolioUrl} onChange={(e) => updateField('portfolioUrl', e.target.value)} placeholder="https://yourportfolio.com" className="bg-white dark:bg-[#0B1121]" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Projects */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#0D9488]/10 text-[#0D9488] flex items-center justify-center text-sm font-bold">4</span>
              Portfolio Projects
            </h2>
            
            {data.projects.length > 0 && (
              <div className="space-y-3 mb-6">
                {data.projects.map((project, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-[#0B1121] border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium text-[#111827] dark:text-white">{project.title}</h4>
                        {project.description && <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">{project.description}</p>}
                        {project.projectUrl && <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] hover:underline text-sm mt-2 inline-block">View Project →</a>}
                      </div>
                      <button type="button" onClick={() => removeProject(index)} className="text-red-500 hover:text-red-700 ml-4 p-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 rounded-xl p-6 border-2 border-dashed border-[#0D9488]/30">
              <h3 className="font-semibold text-[#111827] dark:text-white mb-4">Add a New Project</h3>
              <div className="space-y-4">
                <Input
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  placeholder="Project Title *"
                  className="bg-white dark:bg-[#0B1121]"
                />
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="Brief description of what you built and your role..."
                  rows={2}
                  className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-[#111827] dark:text-white resize-none"
                />
                <Input
                  value={newProject.projectUrl}
                  onChange={(e) => setNewProject({ ...newProject, projectUrl: e.target.value })}
                  placeholder="Project URL (Optional)"
                  className="bg-white dark:bg-[#0B1121]"
                />
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Skills Used</label>
                  <SkillsMultiSelect
                    value={newProject.skills}
                    onChange={(skills) => setNewProject({ ...newProject, skills })}
                    audience="talent"
                  />
                </div>
                <Button type="button" onClick={addProject} disabled={!newProject.title.trim()} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white">
                  Add Project
                </Button>
              </div>
            </div>
          </div>

          {/* Sticky Save Button */}
          <div className="sticky bottom-4 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-md p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg flex items-center justify-between">
            <p className="text-sm text-[#6B7280] dark:text-gray-400 hidden sm:block">
              Make sure to save your progress before leaving.
            </p>
            <div className="flex gap-3 w-full sm:w-auto">
              <Link href="/talent/dashboard">
                <Button type="button" variant="outline" className="w-full sm:w-auto border-gray-300 dark:border-gray-700">Cancel</Button>
              </Link>
              <Button type="submit" disabled={saving} className="w-full sm:w-auto bg-[#0D9488] hover:bg-[#0F766E] text-white px-8">
                {saving ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Saving...
                  </span>
                ) : 'Save Profile'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}