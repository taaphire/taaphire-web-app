'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, LabelList,
} from 'recharts';
import { useRouter } from 'next/navigation';

interface Stats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
  signupsByDate: { date: string; count: number }[];
  experienceDistribution: { name: string; count: number }[];
}

type DateRangeFilter = '7days' | '30days' | '3months' | '6months' | '1year' | 'custom';

interface CountryInfo {
  name: string;
  flag: string;
}

const countryData: Record<string, CountryInfo> = {
  '+234': { name: 'Nigeria', flag: '🇳🇬' },
  '+254': { name: 'Kenya', flag: '🇰🇪' },
  '+233': { name: 'Ghana', flag: '🇬' },
  '+27': { name: 'South Africa', flag: '🇿' },
  '+256': { name: 'Uganda', flag: '🇺🇬' },
  '+250': { name: 'Rwanda', flag: '🇷🇼' },
  '+255': { name: 'Tanzania', flag: '🇹🇿' },
  '+20': { name: 'Egypt', flag: '🇪🇬' },
  '+212': { name: 'Morocco', flag: '🇲' },
  '+237': { name: 'Cameroon', flag: '🇨🇲' },
  '+225': { name: "Côte d'Ivoire", flag: '🇨🇮' },
  '+221': { name: 'Senegal', flag: '🇸🇳' },
  '+251': { name: 'Ethiopia', flag: '🇪🇹' }
};

const COLORS = ['#0D9488', '#F97316', '#FBBF24', '#10B981', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

// Experience-specific colors (gradient from junior to senior)
const EXPERIENCE_COLORS = [
  '#94A3B8', // 0-1 (slate - junior)
  '#06B6D4', // 1-2 (cyan)
  '#0D9488', // 2-3 (teal)
  '#10B981', // 3-5 (emerald)
  '#FBBF24', // 5-7 (amber)
  '#F97316', // 7-10 (orange)
  '#EF4444', // 10+ (red - senior)
];

// Custom tooltip for country chart
const CountryTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">{data.flag}</span>
          <span className="font-semibold text-[#111827] dark:text-white">{data.displayName}</span>
        </div>
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Signups: {data.count}</p>
      </div>
    );
  }
  return null;
};

// Custom tooltip for experience distribution
const ExperienceTooltip = ({ active, payload, totalTalent }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percentage = totalTalent > 0 ? ((data.count / totalTalent) * 100).toFixed(1) : 0;
    return (
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3">
        <div className="flex items-center gap-2 mb-1">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: data.fill }}
          />
          <span className="font-semibold text-[#111827] dark:text-white">
            {data.name} years
          </span>
        </div>
        <p className="text-sm text-[#6B7280] dark:text-gray-400">
          Count: <span className="font-semibold text-[#111827] dark:text-white">{data.count}</span>
        </p>
        <p className="text-sm text-[#6B7280] dark:text-gray-400">
          Share: <span className="font-semibold text-[#111827] dark:text-white">{percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

// Helper to format date for grouping
const formatDateKey = (dateStr: string, filter: DateRangeFilter): string => {
  const date = new Date(dateStr);
  
  switch (filter) {
    case '7days':
    case '30days':
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    case '3months':
    case '6months':
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    case '1year':
    case 'custom':
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    default:
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
};

// Helper to aggregate data by date range
const aggregateDataByFilter = (data: any[], filter: DateRangeFilter) => {
  const aggregated: Record<string, number> = {};
  
  data.forEach((item) => {
    const key = formatDateKey(item.date, filter);
    aggregated[key] = (aggregated[key] || 0) + item.count;
  });
  
  return Object.entries(aggregated).map(([date, count]) => ({
    date,
    count,
  }));
};

// Helper to get country name from code
const getCountryName = (code: string): string => {
  return countryData[code]?.name || code;
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>('30days');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  const router = useRouter();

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
    return <div className="text-center py-12 text-red-600">Failed to load analytics</div>;
  }

  const audienceData = [
    { name: 'Talent', value: stats.talentCount },
    { name: 'Hiring', value: stats.hiringCount },
  ];

  // Aggregate signups by selected date range
  const aggregatedSignups = aggregateDataByFilter(stats.signupsByDate, dateRangeFilter);

  // Transform countries data to include names and flags (show top 10)
  const allCountriesWithFlags = stats.topCountries.map((country) => {
    const countryName = getCountryName(country.name);
    const countryInfo = countryData[country.name] || { name: countryName, flag: '🌍' };
    return {
      ...country,
      displayName: countryName,
      flag: countryInfo.flag,
      countryName: countryName,
    };
  });

  const topCountries = allCountriesWithFlags.slice(0, 10);
  const hasMoreCountries = allCountriesWithFlags.length > 10;

  // Prepare experience distribution data with colors and percentages
  const totalTalent = stats.talentCount || 0;
  const experienceData = (stats.experienceDistribution || []).map((item, index) => ({
    ...item,
    fill: EXPERIENCE_COLORS[index % EXPERIENCE_COLORS.length],
    percentage: totalTalent > 0 ? `${((item.count / totalTalent) * 100).toFixed(1)}%` : '0.0%',
  }));

  const filterOptions: { value: DateRangeFilter; label: string }[] = [
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '1year', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const handleViewAllCountries = () => {
    router.push('/admin/waitlist');
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-black">Analytics</h1>
        <p className="text-[#6B7280] dark:text-gray-400 mt-2 text-sm sm:text-base">Insights and trends from your waitlist</p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 mb-6">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-[#374151] dark:text-gray-300">Date Range:</span>
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setDateRangeFilter(option.value)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  dateRangeFilter === option.value
                    ? 'bg-[#0D9488] text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-[#374151] dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        
        {dateRangeFilter === 'custom' && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
            <input
              type="date"
              value={customDateRange.start}
              onChange={(e) => setCustomDateRange({ ...customDateRange, start: e.target.value })}
              className="w-full sm:w-auto px-3 py-2 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg text-sm"
            />
            <span className="text-[#6B7280]">to</span>
            <input
              type="date"
              value={customDateRange.end}
              onChange={(e) => setCustomDateRange({ ...customDateRange, end: e.target.value })}
              className="w-full sm:w-auto px-3 py-2 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg text-sm"
            />
            <button
              onClick={() => {
                console.log('Custom range:', customDateRange);
              }}
              className="w-full sm:w-auto px-4 py-2 bg-[#0D9488] text-white rounded-lg text-sm font-medium hover:bg-[#0F766E]"
            >
              Apply
            </button>
          </div>
        )}
      </div>

      {/* Audience Split + Signups Over Time */}
      <div className="grid grid-cols-1 gap-6 mb-6">
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Audience Split</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={audienceData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {audienceData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Signups Over Time</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={aggregatedSignups}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="date" 
                stroke="#6B7280" 
                fontSize={10}
                angle={-45}
                textAnchor="end"
                height={60}
                interval="preserveStartEnd"
              />
              <YAxis stroke="#6B7280" fontSize={11} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#0D9488" 
                strokeWidth={2} 
                dot={{ fill: '#0D9488', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Skills + Years of Experience Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Skills */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Top Skills Demand</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.topSkills} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis type="number" stroke="#6B7280" fontSize={11} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#6B7280" 
                fontSize={11} 
                width={80}
                tick={{ fontSize: 10 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="count" fill="#0D9488" radius={[0, 4, 4, 0]}>
                <LabelList 
                  dataKey="count" 
                  position="right" 
                  fill="#374151" 
                  fontSize={10}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Years of Experience Distribution */}
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#111827] dark:text-white">
              Years of Experience
            </h2>
            <span className="text-xs text-[#6B7280] dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
              {totalTalent} talents total
            </span>
          </div>
          
          {experienceData.length === 0 ? (
            <div className="flex items-center justify-center h-[300px] text-[#6B7280] dark:text-gray-400">
              No experience data available yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={experienceData} layout="vertical" margin={{ left: 10, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  type="number" 
                  stroke="#6B7280" 
                  fontSize={11}
                  domain={[0, 'dataMax + 1']}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  stroke="#6B7280" 
                  fontSize={11} 
                  width={40}
                  tick={{ fontSize: 10 }}
                  tickFormatter={(value) => `${value} yrs`}
                />
                <Tooltip 
                  content={<ExperienceTooltip totalTalent={totalTalent} />}
                  cursor={{ fill: 'rgba(13, 148, 136, 0.05)' }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={true}
                >
                  {experienceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                  <LabelList 
                    dataKey="percentage" 
                    position="right" 
                    fill="#374151" 
                    fontSize={10}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}

          {/* Legend */}
          {experienceData.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {experienceData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-1.5 text-xs">
                    <div 
                      className="w-3 h-3 rounded-sm" 
                      style={{ backgroundColor: EXPERIENCE_COLORS[index % EXPERIENCE_COLORS.length] }}
                    />
                    <span className="text-[#6B7280] dark:text-gray-400">
                      {item.name} yrs: <span className="font-semibold text-[#111827] dark:text-white">{item.count}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white">Geographic Distribution</h2>
          {hasMoreCountries && (
            <button
              onClick={handleViewAllCountries}
              className="text-sm text-[#0D9488] hover:text-[#0F766E] font-medium flex items-center gap-1 transition-colors"
            >
              View All Countries
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
        
        {topCountries.length === 0 ? (
          <div className="flex items-center justify-center h-[250px] text-[#6B7280] dark:text-gray-400">
            No geographic data available yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topCountries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="displayName" 
                stroke="#6B7280" 
                fontSize={10}
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
              />
              <YAxis stroke="#6B7280" fontSize={11} />
              <Tooltip content={<CountryTooltip />} />
              <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]}>
                <LabelList 
                  dataKey="count" 
                  position="top" 
                  fill="#374151" 
                  fontSize={10}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {hasMoreCountries && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
            <p className="text-sm text-[#6B7280] dark:text-gray-400 text-center">
              Showing top 10 of {allCountriesWithFlags.length} countries
            </p>
          </div>
        )}
      </div>
    </div>
  );
}