'use client';

import { useState, useEffect } from 'react';
import { Settings, Shield, Mail, Lock, Save, Loader2, Eye, EyeOff } from 'lucide-react';

export default function AdminSettingsPage() {
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  
  // ✅ Added show/hide password states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => {
        if (data.email) {
          setEmail(data.email);
          setMfaEnabled(data.mfaEnabled);
        }
        setIsLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
          mfaEnabled,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'Settings updated successfully!' });
        setCurrentPassword('');
        setNewPassword('');
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update settings' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0D9488] border-t-transparent"></div></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white flex items-center gap-3">
          <Settings className="w-6 h-6 text-[#0D9488]" /> Admin Settings
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your account security and preferences.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border ${message.type === 'success' ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-6">
        
        {/* Email Section */}
        <div>
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-gray-400" /> Account Email
          </h3>
          <div className="max-w-md">
            <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] transition-all text-sm"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">This email will be used for login and MFA codes.</p>
          </div>
        </div>

        {/* ✅ Updated Change Password Section with Show/Hide Toggles */}
        <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5 text-gray-400" /> Change Password
          </h3>
          <div className="max-w-md space-y-4">
            
            {/* Current Password */}
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Current Password</label>
              <div className="group relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Required to change password"
                  className="w-full px-4 py-3 pr-12 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition-colors hover:text-teal-400 focus-visible:outline-none"
                  aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">New Password</label>
              <div className="group relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="w-full px-4 py-3 pr-12 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition-colors hover:text-teal-400 focus-visible:outline-none"
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Security / MFA Section */}
        <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
          <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-gray-400" /> Security
          </h3>
          <div className="flex items-center justify-between max-w-md p-4 bg-gray-50 dark:bg-[#0B1121] rounded-xl border border-gray-200 dark:border-gray-800">
            <div>
              <p className="font-medium text-[#111827] dark:text-white">Email MFA (Two-Factor Authentication)</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Require a 6-digit code sent to your email on every login.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={mfaEnabled} onChange={(e) => setMfaEnabled(e.target.checked)} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#0D9488]/20 dark:peer-focus:ring-[#0D9488]/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-[#0D9488]"></div>
            </label>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  );
}