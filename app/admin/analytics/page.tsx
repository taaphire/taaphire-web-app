'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, LabelList, Legend
} from 'recharts';
import { useRouter } from 'next/navigation';
import { TrendingUp, Users, Briefcase, Award, MapPin, Globe } from 'lucide-react';

interface RawStats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
  signupsByDate: { date: string; count: number }[];
  experienceDistribution: { name: string; count: number }[];
  completionDistribution: { name: string; count: number }[];
  allProfiles: {
    id: string;
    createdAt: string;
    audience: 'TALENT' | 'HIRING';
    skills?: string[] | string;
    experience?: string;
    completionPercentage: number;
    countryCode?: string;
    country?: string;
  }[];
}

interface FilteredStats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
  signupsByDate: { date: string; count: number }[];
  experienceDistribution: { name: string; count: number }[];
  completionDistribution: { name: string; count: number }[];
  countryComparison: {
    country: string;
    talent: number;
    employers: number;
    total: number;
  }[];
}

type DateRangeFilter = '7days' | '30days' | '3months' | '6months' | '1year' | 'alltime';

const countryData: Record<string, { name: string; flag: string }> = {
  '+234': { name: 'Nigeria', flag: '🇳' },
  '+254': { name: 'Kenya', flag: '🇰' },
  '+233': { name: 'Ghana', flag: '🇬🇭' },
  '+27': { name: 'South Africa', flag: '🇿🇦' },
  '+263': { name: 'Zimbabwe', flag: '🇼' },
  '+260': { name: 'Zambia', flag: '🇲' },
  '+256': { name: 'Uganda', flag: '🇺🇬' },
  '+250': { name: 'Rwanda', flag: '🇷🇼' },
  '+255': { name: 'Tanzania', flag: '🇹🇿' },
  '+20': { name: 'Egypt', flag: '🇪🇬' },
  '+212': { name: 'Morocco', flag: '🇲🇦' },
  '+237': { name: 'Cameroon', flag: '🇨🇲' },
  '+225': { name: "Côte d'Ivoire", flag: '🇮' },
  '+221': { name: 'Senegal', flag: '🇳' },
  '+251': { name: 'Ethiopia', flag: '🇪🇹' },
};

const COLORS = ['#0D9488', '#F97316', '#FBBF24', '#10B981', '#EF4444', '#8B5CF6'];
const COMPLETION_COLORS = ['#EF4444', '#F97316', '#FBBF24', '#10B981'];
const EXPERIENCE_COLORS = ['#94A3B8', '#06B6D4', '#0D9488', '#10B981', '#FBBF24', '#F97316', '#EF4444'];

const getDateRange = (filter: DateRangeFilter) => {
  const now = new Date();
  const startDate = new Date();
  
  switch (filter) {
    case '7days':
      startDate.setDate(now.getDate() - 7);
      break;
    case '30days':
      startDate.setDate(now.getDate() - 30);
      break;
    case '3months':
      startDate.setMonth(now.getMonth() - 3);
      break;
    case '6months':
      startDate.setMonth(now.getMonth() - 6);
      break;
    case '1year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    case 'alltime':
      startDate.setFullYear(2000);
      break;
  }
  
  return startDate;
};

const formatDateKey = (dateStr: string, filter: DateRangeFilter): string => {
  const date = new Date(dateStr);
  if (filter === '7days' || filter === '30days') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3">
        <p className="font-semibold text-[#111827] dark:text-white mb-1">{label}</p>
        <p className="text-sm text-[#0D9488] font-bold">Count: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const CountryComparisonTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3">
        <p className="font-semibold text-[#111827] dark:text-white mb-2">{data.country}</p>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-gray-600 dark:text-gray-400">Talent:</span>
            <span className="font-semibold text-[#0D9488]">{data.talent}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-600 dark:text-gray-400">Employers:</span>
            <span className="font-semibold text-[#F97316]">{data.employers}</span>
          </div>
          <div className="flex justify-between gap-4 pt-1 border-t border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Total:</span>
            <span className="font-bold text-[#111827] dark:text-white">{data.total}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Helper to parse skills (handles both array and JSON string formats)
const parseSkills = (skills: string[] | string | undefined): string[] => {
  if (!skills) return [];
  if (Array.isArray(skills)) return skills;
  if (typeof skills === 'string') {
    try {
      return JSON.parse(skills);
    } catch {
      return skills.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
};

export default function AnalyticsPage() {
  const [rawStats, setRawStats] = useState<RawStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>('30days');
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/stats').then(res => res.json()),
      fetch('/api/admin/signups').then(res => res.json())
    ])
      .then(([statsData, signupsData]) => {
        console.log('📊 Stats data:', statsData);
        console.log('👥 Signups data sample:', signupsData[0]);
        
        setRawStats({
          ...statsData,
          allProfiles: signupsData
        });
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('❌ Error loading analytics:', err);
        setIsLoading(false);
      });
  }, []);

  const filteredStats: FilteredStats | null = useMemo(() => {
    if (!rawStats) return null;

    const startDate = getDateRange(dateRangeFilter);
    const filteredProfiles = rawStats.allProfiles.filter(profile => {
      const profileDate = new Date(profile.createdAt);
      return profileDate >= startDate;
    });

    console.log(`📅 Filtered profiles for ${dateRangeFilter}:`, filteredProfiles.length);

    const talentCount = filteredProfiles.filter(p => p.audience === 'TALENT').length;
    const hiringCount = filteredProfiles.filter(p => p.audience === 'HIRING').length;

    // Skills calculation - with debugging
    const skillCount: Record<string, number> = {};
    let profilesWithSkills = 0;
    
    filteredProfiles.forEach(profile => {
      const skills = parseSkills(profile.skills);
      if (skills.length > 0) {
        profilesWithSkills++;
        skills.forEach(skill => {
          skillCount[skill] = (skillCount[skill] || 0) + 1;
        });
      }
    });
    
    console.log(`🎯 Profiles with skills: ${profilesWithSkills}`);
    console.log(`🎯 Skill counts:`, skillCount);
    
    const topSkills = Object.entries(skillCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // Countries calculation
    const countryCount: Record<string, number> = {};
    filteredProfiles.forEach(profile => {
      const code = profile.countryCode || 'Unknown';
      countryCount[code] = (countryCount[code] || 0) + 1;
    });
    const topCountries = Object.entries(countryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    // Signups by date
    const dateCount: Record<string, number> = {};
    filteredProfiles.forEach(profile => {
      const dateStr = new Date(profile.createdAt).toISOString().split('T')[0];
      dateCount[dateStr] = (dateCount[dateStr] || 0) + 1;
    });
    const signupsByDate = Object.entries(dateCount)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    // Experience distribution
    const expCount: Record<string, number> = {};
    filteredProfiles.filter(p => p.audience === 'TALENT').forEach(profile => {
      const exp = profile.experience || 'UNKNOWN';
      expCount[exp] = (expCount[exp] || 0) + 1;
    });
    const expOrder = ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'EXPERT', 'UNKNOWN'];
    const experienceDistribution = Object.entries(expCount)
      .sort(([a], [b]) => expOrder.indexOf(a) - expOrder.indexOf(b))
      .map(([name, count]) => ({ name, count }));

    // Completion distribution
    const compCount = { '0-25%': 0, '26-50%': 0, '51-75%': 0, '76-100%': 0 };
    filteredProfiles.forEach(profile => {
      const pct = profile.completionPercentage || 0;
      if (pct <= 25) compCount['0-25%']++;
      else if (pct <= 50) compCount['26-50%']++;
      else if (pct <= 75) compCount['51-75%']++;
      else compCount['76-100%']++;
    });
    const completionDistribution = Object.entries(compCount).map(([name, count]) => ({ name, count }));

    // Country comparison
    const countryMap: Record<string, { talent: number; employers: number }> = {};
    filteredProfiles.forEach(profile => {
      const countryCode = profile.countryCode || 'Unknown';
      const countryName = countryData[countryCode]?.name || profile.country || countryCode;
      
      if (!countryMap[countryName]) {
        countryMap[countryName] = { talent: 0, employers: 0 };
      }
      
      if (profile.audience === 'TALENT') {
        countryMap[countryName].talent++;
      } else {
        countryMap[countryName].employers++;
      }
    });
    
    const countryComparison = Object.entries(countryMap)
      .map(([country, data]) => ({
        country,
        talent: data.talent,
        employers: data.employers,
        total: data.talent + data.employers
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    return {
      totalSignups: filteredProfiles.length,
      talentCount,
      hiringCount,
      topSkills,
      topCountries,
      signupsByDate,
      experienceDistribution,
      completionDistribution,
      countryComparison,
    };
  }, [rawStats, dateRangeFilter]);

  const aggregatedSignups = useMemo(() => {
    if (!filteredStats) return [];

    const map = new Map<string, { date: string; count: number; sortKey: string }>();

    filteredStats.signupsByDate.forEach((item) => {
      const dateObj = new Date(item.date);
      const displayDate = formatDateKey(item.date, dateRangeFilter);
      const sortKey = (dateRangeFilter === '7days' || dateRangeFilter === '30days')
        ? dateObj.toISOString().split('T')[0]
        : `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;

      const existing = map.get(sortKey);
      if (existing) {
        existing.count += item.count;
      } else {
        map.set(sortKey, { date: displayDate, count: item.count, sortKey });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [filteredStats, dateRangeFilter]);

  const filterOptions: { value: DateRangeFilter; label: string }[] = [
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '1year', label: 'Last Year' },
    { value: 'alltime', label: 'All Time' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  if (!filteredStats) {
    return <div className="text-center py-12 text-red-600">Failed to load analytics</div>;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-white">Analytics Dashboard</h1>
        <p className="text-[#6B7280] dark:text-gray-400 mt-2 text-sm sm:text-base">Comprehensive insights into talent acquisition and platform growth.</p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-[#374151] dark:text-gray-300 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Trend Filter:
          </span>
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setDateRangeFilter(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  dateRangeFilter === option.value
                    ? 'bg-[#0D9488] text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-800 text-[#374151] dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-[#0D9488]/10 rounded-lg flex items-center justify-center text-[#0D9488]"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Signups</p>
            <p className="text-2xl font-bold text-[#111827] dark:text-white">{filteredStats.totalSignups}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-600"><Briefcase className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Talent Profiles</p>
            <p className="text-2xl font-bold text-[#111827] dark:text-white">{filteredStats.talentCount}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-[#F97316]/10 rounded-lg flex items-center justify-center text-[#F97316]"><Award className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Employers</p>
            <p className="text-2xl font-bold text-[#111827] dark:text-white">{filteredStats.hiringCount}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center text-purple-600"><MapPin className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Countries</p>
            <p className="text-2xl font-bold text-[#111827] dark:text-white">{filteredStats.topCountries.length}</p>
          </div>
        </div>
      </div>

      {/* Charts Row 1: Audience & Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Audience Split</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie 
                data={[
                  { name: 'Talent', value: filteredStats.talentCount }, 
                  { name: 'Hiring', value: filteredStats.hiringCount }
                ]} 
                cx="50%" 
                cy="50%" 
                innerRadius={60} 
                outerRadius={90} 
                paddingAngle={5} 
                dataKey="value"
              >
                {[
                  { name: 'Talent', value: filteredStats.talentCount }, 
                  { name: 'Hiring', value: filteredStats.hiringCount }
                ].map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Signups Over Time</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={aggregatedSignups}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-gray-700" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={11} angle={-45} textAnchor="end" height={50} interval="preserveStartEnd" />
              <YAxis stroke="#6B7280" fontSize={11} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="count" stroke="#0D9488" strokeWidth={3} dot={{ fill: '#0D9488', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2: Skills & Country Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Top Skills Demand</h2>
          {filteredStats.topSkills.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
              <Award className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No skills data in this period</p>
              <p className="text-xs mt-2">Check browser console for debugging info</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={filteredStats.topSkills} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-gray-700" />
                <XAxis type="number" stroke="#6B7280" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#6B7280" fontSize={11} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#0D9488" radius={[0, 4, 4, 0]}>
                  <LabelList dataKey="count" position="right" fill="#374151" className="dark:fill-gray-300" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#111827] dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#0D9488]" />
              Country Comparison
            </h2>
          </div>
          {filteredStats.countryComparison.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
              <Globe className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No country data in this period</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={filteredStats.countryComparison} margin={{ top: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-gray-700" />
                <XAxis dataKey="country" stroke="#6B7280" fontSize={10} angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="#6B7280" fontSize={11} allowDecimals={false} />
                <Tooltip content={<CountryComparisonTooltip />} />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="talent" name="Talent" stackId="a" fill="#0D9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="employers" name="Employers" stackId="a" fill="#F97316" radius={[0, 0, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Charts Row 3: Experience & Completion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Years of Experience</h2>
          {filteredStats.experienceDistribution.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
              <Award className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No experience data in this period</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={filteredStats.experienceDistribution} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-gray-700" />
                <XAxis type="number" stroke="#6B7280" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#6B7280" fontSize={11} width={70} tickFormatter={(val) => val === 'UNKNOWN' ? 'Not Set' : val} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {filteredStats.experienceDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={EXPERIENCE_COLORS[index % EXPERIENCE_COLORS.length]} />
                  ))}
                  <LabelList dataKey="count" position="right" fill="#374151" className="dark:fill-gray-300" fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Profile Completion Rates</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie 
                data={filteredStats.completionDistribution} 
                cx="50%" 
                cy="50%" 
                innerRadius={60} 
                outerRadius={90} 
                dataKey="count"
                paddingAngle={2}
              >
                {filteredStats.completionDistribution.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COMPLETION_COLORS[index % COMPLETION_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value: string, entry: any) => {
                  if (entry && entry.payload) {
                    const total = filteredStats.completionDistribution.reduce((acc, curr) => acc + curr.count, 0);
                    const percent = total > 0 ? ((entry.payload.count / total) * 100).toFixed(1) : 0;
                    return (
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {value}: <span className="font-semibold">{entry.payload.count} ({percent}%)</span>
                      </span>
                    );
                  }
                  return value;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}