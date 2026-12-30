'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Briefcase, Building2, TrendingUp, Award, Globe, ArrowRight } from 'lucide-react';
import { Badge, FourDotLoader, Reveal, cn } from '@/components/ds';
import { surfaceClass } from '@/components/dashboard/ui';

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
        <FourDotLoader label="Loading dashboard data" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="rounded-surface border border-danger-line bg-danger-soft px-4 py-6 text-center text-sm font-medium text-danger-ink">
        Failed to load dashboard data
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Signups',
      value: stats.totalSignups,
      icon: Users,
      color: 'bg-brand-soft text-brand-ink',
      text: 'text-brand-ink',
      href: '/admin/signups'
    },
    {
      label: 'Talent Profiles',
      value: stats.talentCount,
      icon: Briefcase,
      color: 'bg-brand-soft text-brand-ink',
      text: 'text-brand-ink',
      href: '/admin/signups?filter=talent'
    },
    {
      label: 'Employers',
      value: stats.hiringCount,
      icon: Building2,
      color: 'bg-accent-soft text-accent-ink',
      text: 'text-accent-ink',
      href: '/admin/signups?filter=employer'
    },
    {
      label: 'Completion Rate',
      value: `${stats.totalSignups > 0 ? Math.round((stats.talentCount / stats.totalSignups) * 100) : 0}%`,
      icon: TrendingUp,
      color: 'bg-brand-soft text-brand-ink',
      text: 'text-brand-ink'
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Dashboard Overview</h1>
          <p className="text-sm text-ink-muted mt-1">Welcome back, explore TaapHire.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Reveal key={stat.label} delay={index * 60} className="h-full">
              <div className={cn(surfaceClass, 'group h-full p-5 transition-[border-color,box-shadow] duration-200 hover:border-brand-line hover:shadow-md')}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 ${stat.color} rounded-control flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="font-display text-2xl font-bold text-ink tabular-nums">{stat.value}</div>
                <div className="text-xs font-medium text-ink-subtle mt-1 uppercase tracking-[0.06em]">{stat.label}</div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Skills */}
        <Reveal delay={0} className="lg:col-span-1 h-full">
          <div className={cn(surfaceClass, 'p-6 h-full')}>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-soft text-brand-ink">
                <Award className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-semibold text-ink">Top Skills</h2>
            </div>
            <div className="space-y-4">
              {stats.topSkills.slice(0, 6).map((skill) => {
                const maxCount = stats.topSkills[0]?.count || 1;
                const percentage = (skill.count / maxCount) * 100;
                return (
                  <div key={skill.name}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-ink">{skill.name}</span>
                      <span className="text-ink-subtle tabular-nums">{skill.count}</span>
                    </div>
                    <div className="h-2 bg-line rounded-full overflow-hidden">
                      <div className="h-full bg-brand-strong rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Top Countries */}
        <Reveal delay={90} className="lg:col-span-1 h-full">
          <div className={cn(surfaceClass, 'p-6 h-full')}>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-soft text-brand-ink">
                <Globe className="w-5 h-5" />
              </div>
              <h2 className="font-display text-base font-semibold text-ink">Top Countries</h2>
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {stats.topCountries.map((country) => {
                const countryInfo = countryData[country.name] || { name: country.name, flag: '🌍' };
                return (
                  <div key={country.name} className="flex items-center justify-between py-2.5 border-b border-line last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xl leading-none">{countryInfo.flag}</span>
                      <span className="font-medium text-sm text-ink">{countryInfo.name}</span>
                    </div>
                    <Badge tone="neutral">{country.count}</Badge>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Recent Signups Table */}
        <Reveal delay={180} className="lg:col-span-1">
          <div className={cn(surfaceClass, 'overflow-hidden flex flex-col h-full')}>
            <div className="p-6 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-soft text-brand-ink">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="font-display text-base font-semibold text-ink">Recent Signups</h2>
              </div>
              <Link href="/admin/signups" className="inline-flex items-center gap-1 text-brand-ink hover:text-brand-deep text-xs font-semibold">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-subtle">
                  <tr>
                    <th className="py-3 px-5 font-semibold text-ink-subtle text-xs uppercase tracking-[0.06em]">Name</th>
                    <th className="py-3 px-5 font-semibold text-ink-subtle text-xs uppercase tracking-[0.06em]">Country</th>
                    <th className="py-3 px-5 font-semibold text-ink-subtle text-xs uppercase tracking-[0.06em]">Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stats.recentSignups.map((profile) => {
                    const countryInfo = countryData[profile.countryCode] || { name: profile.country || 'Unknown', flag: '🌍' };
                    return (
                      <tr key={profile.id} className="hover:bg-surface-subtle transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-ink">{profile.fullName || 'Unnamed'}</div>
                          <div className="text-xs text-ink-subtle truncate max-w-[150px]">{profile.email}</div>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2">
                            <span className="text-lg leading-none">{countryInfo.flag}</span>
                            <span className="text-xs text-ink-muted">{countryInfo.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <Badge
                            tone={profile.profileLevel === 'PROFILE_COMPLETE' ? 'success' : profile.profileLevel === 'PROFILE_BASIC' ? 'primary' : 'neutral'}
                            className="uppercase text-[10px]"
                          >
                            {profile.profileLevel?.replace('_', ' ') || 'Registered'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}