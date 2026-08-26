'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';

interface Stats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  recentSignups: any[];
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
  signupsByDate: { date: string; count: number }[];
}

// Map dial codes to country names and flags
const countryData: Record<string, { name: string; flag: string }> = {
  '+234': { name: 'Nigeria', flag: '🇳' },
  '+254': { name: 'Kenya', flag: '🇪' },
  '+233': { name: 'Ghana', flag: '🇭' },
  '+27': { name: 'South Africa', flag: '🇦' },
  '+256': { name: 'Uganda', flag: '🇺🇬' },
  '+250': { name: 'Rwanda', flag: '🇷🇼' },
  '+255': { name: 'Tanzania', flag: '🇹' },
  '+20': { name: 'Egypt', flag: '🇪🇬' },
  '+212': { name: 'Morocco', flag: '🇦' },
  '+237': { name: 'Cameroon', flag: '🇨🇲' },
  '+225': { name: "Côte d'Ivoire", flag: '🇨' },
  '+221': { name: 'Senegal', flag: '🇸' },
  '+251': { name: 'Ethiopia', flag: '🇹' }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  if (!stats) {
    return <div className="text-center py-12 text-red-600">Failed to load stats</div>;
  }

  const statCards = [
    { label: 'Total Signups', value: stats.totalSignups, icon: '👥', color: 'bg-[#0D9488]' },
    { label: 'Talent', value: stats.talentCount, icon: '', color: 'bg-blue-500' },
    { label: 'Hiring', value: stats.hiringCount, icon: '', color: 'bg-[#F97316]' },
    { label: 'This Week', // ✅ NEW (Safe fallback prevents the crash)
value: (stats.signupsByDate || []).slice(-7).reduce((sum: number, d: any) => sum + (d.count || 0), 0), icon: '', color: 'bg-purple-500' },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#6B7280]">Admin Dashboard</h1>
        <p className="text-[#6B7280] dark:text-gray-400 mt-2 text-sm sm:text-base">Welcome to the TaapHire Admin 🔏</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.color} rounded-lg flex items-center justify-center text-xl sm:text-2xl`}>
                {stat.icon}
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-white">{stat.value}</div>
            <div className="text-xs sm:text-sm text-[#6B7280] dark:text-gray-400 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 sm:mb-8">
        {/* Top Skills */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Top Skills</h2>
          <div className="space-y-3">
            {stats.topSkills.slice(0, 8).map((skill, index) => {
              const maxCount = stats.topSkills[0]?.count || 1;
              const percentage = (skill.count / maxCount) * 100;
              return (
                <div key={skill.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-[#374151] dark:text-gray-300 text-xs sm:text-sm">{skill.name}</span>
                    <span className="text-[#6B7280] dark:text-gray-400 text-xs sm:text-sm">{skill.count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D9488] rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Countries */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Top Countries</h2>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {stats.topCountries.map((country) => {
              const countryInfo = countryData[country.name] || { name: country.name, flag: '' };
              return (
                <div key={country.name} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-xl sm:text-2xl">{countryInfo.flag}</span>
                    <span className="font-medium text-[#374151] dark:text-gray-300 text-xs sm:text-sm">{countryInfo.name}</span>
                  </div>
                  <span className="bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold">
                    {country.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Signups */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white">Recent Signups</h2>
          <Link href="/admin/waitlist" className="text-[#0D9488] hover:text-[#0F766E] text-sm font-medium">
            View all →
          </Link>
        </div>
        
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] dark:text-gray-400">Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] dark:text-gray-400">Email</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] dark:text-gray-400">Audience</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] dark:text-gray-400">Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentSignups.map((signup) => (
                <tr key={signup.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-[#0B1121]">
                  <td className="py-3 px-4 text-sm font-medium text-[#111827] dark:text-white">{signup.fullName}</td>
                  <td className="py-3 px-4 text-sm text-[#374151] dark:text-gray-300">{signup.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      signup.audience === 'TALENT' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {signup.audience}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-[#6B7280] dark:text-gray-400">
                    {new Date(signup.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {stats.recentSignups.map((signup) => (
            <div key={signup.id} className="border border-gray-200 dark:border-gray-800 rounded-lg p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-[#111827] dark:text-white text-sm">{signup.fullName}</h3>
                  <p className="text-xs text-[#374151] dark:text-gray-300">{signup.email}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  signup.audience === 'TALENT' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-orange-100 text-orange-700'
                }`}>
                  {signup.audience}
                </span>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-gray-400">
                {new Date(signup.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}