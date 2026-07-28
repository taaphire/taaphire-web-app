'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { getUserSession } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ProfilePage() {
  const router = useRouter();
  
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>({});
  
  const [uploadingId, setUploadingId] = useState(false);
  const [livenessUrl, setLivenessUrl] = useState('');
  const [submittingLiveness, setSubmittingLiveness] = useState(false);

  const fetchProfile = useCallback(async (email: string) => {
    try {
      const res = await fetch(`/api/talent/profile?email=${email}`);
      const data = await res.json();
      if (res.ok) {
        setProfile(data);
        setFormData({
          fullName: data.fullName || '',
          bio: data.bio || '',
          hourlyRate: data.hourlyRate || '',
          availability: data.availability || 'AVAILABLE',
          linkedinUrl: data.linkedinUrl || '',
          dribbbleUrl: data.dribbbleUrl || '',
          profilePhoto: data.profilePhoto || '',
        });
        setLivenessUrl(data.livenessCheckUrl || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const session = getUserSession();
    if (!session) { 
      router.push('/auth/login'); 
      return; 
    }
    fetchProfile(session.email);
    
    const interval = setInterval(() => {
      fetchProfile(session.email);
    }, 10000);
    
    return () => clearInterval(interval);
  }, [router, fetchProfile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const session = getUserSession();
      const res = await fetch(`/api/talent/profile?email=${session?.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        alert('Profile details updated!');
      }
    } catch (err) { 
      console.error(err); 
      alert('Failed to save profile');
    } finally { 
      setSaving(false); 
    }
  };

  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadingId(true);
    setTimeout(async () => {
      try {
        const session = getUserSession();
        if (!session) return;
        
        const res = await fetch(`/api/talent/profile?email=${session.email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            governmentIdUrl: `uploaded-id-${Date.now()}.pdf`,
            idVerificationStatus: 'PENDING'
          }),
        });
        
        if (res.ok) {
          const updated = await res.json();
          setProfile(updated);
          alert('ID uploaded successfully! Status: Pending Admin Approval.');
          await fetchProfile(session.email);
        } else {
          alert('Failed to upload ID');
        }
      } catch (err) { 
        console.error(err); 
        alert('Error uploading ID');
      } finally { 
        setUploadingId(false); 
      }
    }, 1500);
  };

  const handleLivenessSubmit = async () => {
    if (!livenessUrl.trim()) {
      alert('Please enter a valid video URL');
      return;
    }
    
    setSubmittingLiveness(true);
    try {
      const session = getUserSession();
      if (!session) return;
      
      const res = await fetch(`/api/talent/profile?email=${session.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          livenessCheckUrl: livenessUrl,
          livenessVerificationStatus: 'PENDING'
        }),
      });
      
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        alert('Liveness video submitted! Status: Pending Admin Approval.');
        await fetchProfile(session.email);
      } else {
        alert('Failed to submit liveness video');
      }
    } catch (err) { 
      console.error(err); 
      alert('Error submitting liveness video');
    } finally { 
      setSubmittingLiveness(false); 
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div></div>;
  if (!profile) return <div className="min-h-screen flex items-center justify-center">Profile not found</div>;

  const idStatus = profile.idVerificationStatus || 'NOT_SUBMITTED';
  const livenessStatus = profile.livenessVerificationStatus || 'NOT_SUBMITTED';
  const isFullyVerified = idStatus === 'APPROVED' && livenessStatus === 'APPROVED';

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'APPROVED': return 'text-green-600 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800';
      case 'PENDING': return 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'REJECTED': return 'text-red-600 bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
      case 'RESUBMIT': return 'text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800';
      default: return 'text-gray-600 bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700';
    }
  };

  const canUploadId = idStatus === 'NOT_SUBMITTED' || idStatus === 'REJECTED' || idStatus === 'RESUBMIT';
  const canSubmitLiveness = livenessStatus === 'NOT_SUBMITTED' || livenessStatus === 'REJECTED' || livenessStatus === 'RESUBMIT';
  const formatDate = (date: any) => date ? new Date(date).toLocaleDateString() : 'Never';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121]">
      <header className="bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <Link href="/talent/dashboard" className="text-sm text-[#6B7280] hover:text-[#0D9488] font-medium">← Back to Dashboard</Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-display font-bold text-[#111827] dark:text-white">Profile & Verification</h1>
          {isFullyVerified && (
            <div className="px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              Verified Talent
            </div>
          )}
        </div>

        {/* Verification Section */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#111827] dark:text-white">Identity Verification</h2>
            <div className="text-right">
              <p className="text-sm text-[#6B7280] dark:text-gray-400">Current Trust Score</p>
              <p className="text-2xl font-bold text-[#0D9488]">{profile.trustScore}% / 50%</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* 1. Profile Photo */}
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 text-center hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer relative">
              <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setFormData({...formData, profilePhoto: URL.createObjectURL(file)});
                }}
              />
              {formData.profilePhoto ? (
                <img src={formData.profilePhoto} className="w-20 h-20 rounded-full mx-auto mb-2 object-cover" alt="Profile" />
              ) : (
                <svg className="w-10 h-10 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              )}
              <p className="text-sm font-medium text-[#111827] dark:text-white">Upload Profile Photo</p>
            </div>

            {/* 2. Overall Verification Badge */}
            <div className={`border-2 rounded-xl p-6 text-center flex flex-col items-center justify-center ${
              profile.verificationStatus === 'APPROVED' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 
              profile.verificationStatus === 'PENDING' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : 
              profile.verificationStatus === 'REJECTED' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
              'border-gray-300 bg-gray-50 dark:bg-gray-800'
            }`}>
              <p className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-2">Overall Status</p>
              <p className={`text-xl font-bold ${
                profile.verificationStatus === 'APPROVED' ? 'text-green-700 dark:text-green-400' : 
                profile.verificationStatus === 'PENDING' ? 'text-yellow-700 dark:text-yellow-400' : 
                profile.verificationStatus === 'REJECTED' ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
              }`}>
                {profile.verificationStatus === 'APPROVED' ? '✓ Fully Verified' : profile.verificationStatus.replace('_', ' ')}
              </p>
              {profile.verificationStatus === 'APPROVED' && <p className="text-xs text-green-600 mt-1">You have earned the Verified Talent badge!</p>}
            </div>
          </div>

          {/* 3. ID Verification Block */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-[#111827] dark:text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                Government ID / DL
              </h3>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(idStatus)}`}>
                {idStatus.replace('_', ' ')}
              </span>
            </div>
            
            {canUploadId ? (
              <div className="space-y-3">
                {/* INSTRUCTIONS ADDED HERE */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-xs text-blue-800 dark:text-blue-200">
                    <strong>Instructions:</strong> Upload a clear front side of your original government issued ID or DL. Ensure all text is readable and the photo is well-lit.
                  </p>
                </div>
                
                {idStatus !== 'NOT_SUBMITTED' && profile.idVerificationNotes && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                    <strong>Admin Note:</strong> {profile.idVerificationNotes}
                  </div>
                )}
                <input type="file" accept="image/*,.pdf" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#0D9488] file:text-white hover:file:bg-[#0F766E]" onChange={handleIdUpload} disabled={uploadingId} />
                {uploadingId && <p className="text-sm text-[#0D9488] mt-2">Uploading...</p>}
              </div>
            ) : idStatus === 'PENDING' ? (
              <p className="text-sm text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
                <svg className="w-4 h-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Awaiting admin review. Last updated: {formatDate(profile.idVerificationUpdatedAt)}
              </p>
            ) : (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Approved on {formatDate(profile.idVerificationUpdatedAt)}
              </p>
            )}
          </div>

          {/* 4. Liveness Verification Block */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-[#111827] dark:text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                Liveness Check Video
              </h3>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(livenessStatus)}`}>
                {livenessStatus.replace('_', ' ')}
              </span>
            </div>
            
            {canSubmitLiveness ? (
              <div className="space-y-3">
                {livenessStatus !== 'NOT_SUBMITTED' && profile.livenessVerificationNotes && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                    <strong>Admin Note:</strong> {profile.livenessVerificationNotes}
                  </div>
                )}
                
                {/* INSTRUCTIONS ADDED HERE */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-xs text-blue-800 dark:text-blue-200">
                    <strong>Instructions:</strong> Record a short 30-sec video or less about your Name, Top Skill, and Where you Come from (Ensure you are in a well-lit area). Upload it to your Google Drive/Do it in Loom and share the link here.
                  </p>
                </div>

                <div className="flex gap-2">
                  <Input 
                    type="url" 
                    value={livenessUrl} 
                    onChange={(e) => setLivenessUrl(e.target.value)} 
                    placeholder="Paste Google Drive / Loom video URL" 
                    className="flex-1" 
                    disabled={submittingLiveness} 
                  />
                  <Button onClick={handleLivenessSubmit} disabled={submittingLiveness || !livenessUrl} className="bg-[#0D9488] hover:bg-[#0F766E]">
                    {submittingLiveness ? 'Submitting...' : 'Submit'}
                  </Button>
                </div>
              </div>
            ) : livenessStatus === 'PENDING' ? (
              <p className="text-sm text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
                <svg className="w-4 h-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Awaiting admin review. Last updated: {formatDate(profile.livenessVerificationUpdatedAt)}
              </p>
            ) : (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Approved on {formatDate(profile.livenessVerificationUpdatedAt)}
              </p>
            )}
          </div>
        </div>

        {/* Editable Professional Details */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 space-y-6">
          <h2 className="text-xl font-bold text-[#111827] dark:text-white">Professional Details</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Full Name</label>
              <Input value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Expected Rate</label>
              <Input value={formData.hourlyRate} onChange={(e) => setFormData({...formData, hourlyRate: e.target.value})} placeholder="e.g. $30/hr or ₦500k/mo" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Professional Bio</label>
            <textarea 
              value={formData.bio} 
              onChange={(e) => setFormData({...formData, bio: e.target.value})} 
              rows={4} 
              className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg text-[#111827] dark:text-white"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">LinkedIn URL</label>
              <Input value={formData.linkedinUrl} onChange={(e) => setFormData({...formData, linkedinUrl: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Dribbble / Portfolio URL</label>
              <Input value={formData.dribbbleUrl} onChange={(e) => setFormData({...formData, dribbbleUrl: e.target.value})} />
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={handleSaveProfile} disabled={saving} className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8">
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}