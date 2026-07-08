'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Stats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  recentSignups: any[];
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
  signupsByDate: { date: string; count: number }[];
}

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
    { label: 'Talent', value: stats.talentCount, icon: '💼', color: 'bg-blue-500' },
    { label: 'Hiring', value: stats.hiringCount, icon: '🏢', color: 'bg-[#F97316]' },
    { label: 'This Week', value: stats.signupsByDate.slice(-7).reduce((sum, d) => sum + d.count, 0), icon: '📅', color: 'bg-purple-500' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#111827]">Dashboard Overview</h1>
        <p className="text-[#6B7280] mt-2">Welcome to the TaapHire Admin 🔏</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-2xl`}>
                {stat.icon}
              </div>
            </div>
            <div className="text-3xl font-bold text-[#111827]">{stat.value}</div>
            <div className="text-sm text-[#6B7280] mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Skills */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-[#111827] mb-4">Top Skills</h2>
          <div className="space-y-3">
            {stats.topSkills.slice(0, 8).map((skill, index) => {
              const maxCount = stats.topSkills[0]?.count || 1;
              const percentage = (skill.count / maxCount) * 100;
              return (
                <div key={skill.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-[#374151]">{skill.name}</span>
                    <span className="text-[#6B7280]">{skill.count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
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
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-[#111827] mb-4">Top Countries</h2>
          <div className="space-y-3">
            {stats.topCountries.map((country) => (
              <div key={country.name} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getCountryFlag(country.name)}</span>
                  <span className="font-medium text-[#374151]">{country.name}</span>
                </div>
                <span className="bg-[#CCFBF1] text-[#0F766E] px-3 py-1 rounded-full text-sm font-semibold">
                  {country.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Signups */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#111827]">Recent Signups</h2>
          <Link href="/admin/waitlist" className="text-[#0D9488] hover:text-[#0F766E] text-sm font-medium">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Email</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Audience</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentSignups.map((signup) => (
                <tr key={signup.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-3 px-4 text-sm font-medium text-[#111827]">{signup.fullName}</td>
                  <td className="py-3 px-4 text-sm text-[#374151]">{signup.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      signup.audience === 'TALENT' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {signup.audience}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-[#6B7280]">
                    {new Date(signup.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function getCountryFlag(code: string): string {
  const flags: Record<string, string> = {
    '+234': '🇳🇬', '+254': '🇰🇪', '+233': '🇬', '+27': '🇿',
    '+256': '🇬', '+250': '🇷🇼', '+255': '🇹🇿', '+20': '🇪🇬',
    '+212': '🇲🇦', '+237': '🇨', '+225': '🇨🇮', '+221': '🇳',
  };
  return flags[code] || '🌍';
}