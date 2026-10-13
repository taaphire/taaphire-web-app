'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Briefcase, Building2, TrendingUp, Award, Globe, ChevronRight } from 'lucide-react';

const countryData: Record<string, { name: string; flag: string }> = {
  '+234': { name: 'Nigeria', flag: '🇬' },
  '+254': { name: 'Kenya', flag: '🇰🇪' },
  '+233': { name: 'Ghana', flag: '🇬🇭' },
  '+27': { name: 'South Africa', flag: '🇦' },
  '+256': { name: 'Uganda', flag: '🇺🇬' },
  '+250': { name: 'Rwanda', flag: '🇷🇼' },
  '+255': { name: 'Tanzania', flag: '🇹🇿' },
  '+20': { name: 'Egypt', flag: '🇪🇬' },
  '+212': { name: 'Morocco', flag: '🇲' },
  '+237': { name: 'Cameroon', flag: '🇲' },
  '+225': { name: "Côte d'Ivoire", flag: '🇨🇮' },
  '+221': { name: 'Senegal', flag: '🇸🇳' },
  '+251': { name: 'Ethiopia', flag: '🇪' },
  '+263': { name: 'Zimbabwe', flag: '🇿🇼' }, // ✅ Added
  '+260': { name: 'Zambia', flag: '🇿🇲' },
  '+265': { name: 'Malawi', flag: '🇼' },
  '+267': { name: 'Botswana', flag: '🇧🇼' },
  '+264': { name: 'Namibia', flag: '🇳🇦' },
  '+258': { name: 'Mozambique', flag: '🇿' },
  '+243': { name: 'DR Congo', flag: '🇨🇩' },
  '+242': { name: 'Congo', flag: '🇬' },
  '+241': { name: 'Gabon', flag: '🇬🇦' },
  '+236': { name: 'CAR', flag: '🇨🇫' },
  '+235': { name: 'Chad', flag: '🇹🇩' },
  '+226': { name: 'Burkina Faso', flag: '🇧🇫' },
  '+223': { name: 'Mali', flag: '🇲' },
  '+227': { name: 'Niger', flag: '🇳🇪' },
  '+229': { name: 'Benin', flag: '🇧🇯' },
  '+228': { name: 'Togo', flag: '🇬' },
  '+232': { name: 'Sierra Leone', flag: '🇸🇱' },
  '+231': { name: 'Liberia', flag: '🇷' },
  '+224': { name: 'Guinea', flag: '🇬🇳' },
  '+245': { name: 'Guinea-Bissau', flag: '🇼' },
  '+230': { name: 'Mauritius', flag: '🇲🇺' },
  '+262': { name: 'Réunion', flag: '🇷🇪' },
  '+269': { name: 'Comoros', flag: '🇰🇲' },
  '+253': { name: 'Djibouti', flag: '🇩🇯' },
  '+252': { name: 'Somalia', flag: '🇸🇴' },
  '+249': { name: 'Sudan', flag: '🇸🇩' },
  '+211': { name: 'South Sudan', flag: '🇸🇸' },
  '+218': { name: 'Libya', flag: '🇾' },
  '+216': { name: 'Tunisia', flag: '🇹🇳' },
  '+239': { name: 'São Tomé', flag: '🇸🇹' },
  '+290': { name: 'St Helena', flag: '🇸🇭' },
  '+291': { name: 'Eritrea', flag: '🇪🇷' },
  '+266': { name: 'Lesotho', flag: '🇱🇸' },
  '+268': { name: 'Eswatini', flag: '🇸🇿' },
  '+238': { name: 'Cape Verde', flag: '🇻' },
  '+220': { name: 'Gambia', flag: '🇬🇲' },
  '+222': { name: 'Mauritania', flag: '🇲🇷' },
  '+240': { name: 'Eq. Guinea', flag: '🇬🇶' },
};

interface Stats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  recentSignups: any[];
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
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
      .catch(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0D9488] border-t-transparent"></div>
      </div>
    );
  }

  if (!stats) return <div className="text-center py-12 text-red-600">Failed to load dashboard data</div>;

  const statCards = [
  { 
    label: 'Total Signups', 
    value: stats.totalSignups, 
    icon: Users, 
    color: 'bg-[#0D9488]', 
    text: 'text-[#0D9488]',
    href: '/admin/signups' // ✅ Add this
  },
  { 
    label: 'Talent Profiles', 
    value: stats.talentCount, 
    icon: Briefcase, 
    color: 'bg-blue-500', 
    text: 'text-blue-600',
    href: '/admin/signups?filter=talent' // ✅ Add this
  },
  { 
    label: 'Employers', 
    value: stats.hiringCount, 
    icon: Building2, 
    color: 'bg-[#F97316]', 
    text: 'text-[#F97316]',
    href: '/admin/signups?filter=employer' // ✅ Add this
  },
  { 
    label: 'Completion Rate', 
    value: `${stats.totalSignups > 0 ? Math.round((stats.talentCount / stats.totalSignups) * 100) : 0}%`, 
    icon: TrendingUp, 
    color: 'bg-purple-500', 
    text: 'text-purple-600' 
  },
];

// In the JSX, make cards clickable:
{statCards.map((stat) => {
  const Icon = stat.icon;
  return (
    <Link 
      key={stat.label} 
      href={stat.href || '#'}
      className="block hover:scale-[1.02] transition-transform"
    >
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center text-white shadow-sm`}>
            <Icon className="w-5 h-5" />
          </div>
          {stat.href && (
            <ChevronRight className={`w-5 h-5 ${stat.text} opacity-0 group-hover:opacity-100 transition-opacity`} />
          )}
        </div>
        <div className="text-2xl font-bold text-[#111827]">{stat.value}</div>
        <div className="text-xs font-medium text-[#6B7280] mt-1 uppercase tracking-wide">{stat.label}</div>
      </div>
    </Link>
  );
})}

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">Dashboard Overview</h1>
          <p className="text-[#6B7280] text-sm mt-1">Welcome back, explore TaapHire.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center text-white shadow-sm`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#111827]">{stat.value}</div>
              <div className="text-xs font-medium text-[#6B7280] mt-1 uppercase tracking-wide">{stat.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Skills */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm lg:col-span-1">
          <div className="flex items-center gap-2 mb-5">
            <Award className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#111827]">Top Skills</h2>
          </div>
          <div className="space-y-4">
            {stats.topSkills.slice(0, 6).map((skill) => {
              const maxCount = stats.topSkills[0]?.count || 1;
              const percentage = (skill.count / maxCount) * 100;
              return (
                <div key={skill.name}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#374151]">{skill.name}</span>
                    <span className="text-[#6B7280]">{skill.count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0D9488] rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Countries */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm lg:col-span-1">
          <div className="flex items-center gap-2 mb-5">
            <Globe className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#111827]">Top Countries</h2>
          </div>
          <div className="space-y-1 max-h-64 overflow-y-auto pr-2">
            {stats.topCountries.map((country) => {
              const countryInfo = countryData[country.name] || { name: country.name, flag: '🌍' };
              return (
                <div key={country.name} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{countryInfo.flag}</span>
                    <span className="font-medium text-sm text-[#374151]">{countryInfo.name}</span>
                  </div>
                  <span className="bg-[#F3F4F6] text-[#374151] px-2.5 py-1 rounded-md text-xs font-bold">
                    {country.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Signups Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm lg:col-span-1 flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0D9488]" />
              <h2 className="text-base font-bold text-[#111827]">Recent Signups</h2>
            </div>
            <Link href="/admin/signups" className="text-[#0D9488] hover:text-[#0F766E] text-xs font-semibold">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="py-3 px-6 font-semibold text-[#6B7280] text-xs uppercase tracking-wider">Name</th>
                  <th className="py-3 px-6 font-semibold text-[#6B7280] text-xs uppercase tracking-wider">Country</th>
                  <th className="py-3 px-6 font-semibold text-[#6B7280] text-xs uppercase tracking-wider">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentSignups.map((profile) => {
                  const countryInfo = countryData[profile.countryCode] || { name: profile.country || 'Unknown', flag: '🌍' };
                  return (
                    <tr key={profile.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="font-medium text-[#111827]">{profile.fullName || 'Unnamed'}</div>
                        <div className="text-xs text-[#6B7280] truncate max-w-[150px]">{profile.email}</div>
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-lg leading-none">{countryInfo.flag}</span>
                          <span className="text-xs text-[#374151]">{countryInfo.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                          profile.profileLevel === 'PROFILE_COMPLETE' ? 'bg-green-100 text-green-700' :
                          profile.profileLevel === 'PROFILE_BASIC' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {profile.profileLevel?.replace('_', ' ') || 'Registered'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}