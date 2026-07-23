'use client';

import { useEffect, useState } from 'react';
import { ProfileLevelBadge } from '@/components/talent/ProfileLevelBadge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Button } from '@/components/ui/button';

export default function TalentDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/talent/profile');
      const data = await response.json();
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                Welcome back, {profile?.fullName || 'Talent'}!
              </h1>
              <div className="flex items-center gap-4">
                <ProfileLevelBadge level={profile?.profileLevel || 'WAITLIST'} size="md" />
                <span className="text-gray-600 dark:text-gray-400">
                  Trust Score: {profile?.trustScore || 0}
                </span>
              </div>
            </div>
            <Button className="bg-teal-500 hover:bg-teal-600">
              Edit Profile
            </Button>
          </div>

          {/* Completion Progress */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Profile Completion
              </span>
              <span className="text-sm font-bold text-teal-600">
                {profile?.completionPercentage || 0}%
              </span>
            </div>
            <ProgressBar 
              currentStep={profile?.completionStep || 0}
              totalSteps={5}
              steps={[
                { id: 1, title: 'Basic Info' },
                { id: 2, title: 'Skills' },
                { id: 3, title: 'Experience' },
                { id: 4, title: 'Portfolio' },
                { id: 5, title: 'Complete' },
              ]}
            />
          </div>
        </div>

        {/* AI Match Score (TaapAI Integration) */}
        {profile?.aiMatchScore && (
          <div className="bg-gradient-to-r from-purple-50 to-teal-50 dark:from-purple-900/20 dark:to-teal-900/20 rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              AI Match Score
            </h2>
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold text-purple-600">
                {Math.round(profile.aiMatchScore * 100)}%
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                Your profile matches with {Math.round(profile.aiMatchScore * 100)}% of available opportunities
              </p>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
            <div className="text-3xl font-bold text-teal-600 mb-1">
              {profile?.applications?.length || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Applications Sent
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
            <div className="text-3xl font-bold text-orange-600 mb-1">
              {profile?.matches?.length || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Matches
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {profile?.projects?.length || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Portfolio Projects
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Next Steps
          </h2>
          <div className="space-y-3">
            {!profile?.isVerified && (
              <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Get Verified
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Complete identity verification to unlock more opportunities
                  </p>
                </div>
                <Button variant="outline" className="border-yellow-500 text-yellow-600">
                  Verify Now
                </Button>
              </div>
            )}
            {profile?.completionPercentage < 100 && (
              <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Complete Your Profile
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Add more details to increase your chances of getting hired
                  </p>
                </div>
                <Button variant="outline" className="border-blue-500 text-blue-600">
                  Continue
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}