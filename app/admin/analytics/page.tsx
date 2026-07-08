'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';

interface Stats {
  totalSignups: number;
  talentCount: number;
  hiringCount: number;
  topSkills: { name: string; count: number }[];
  topCountries: { name: string; count: number }[];
  signupsByDate: { date: string; count: number }[];
}

const COLORS = ['#0D9488', '#F97316', '#FBBF24', '#10B981', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

export default function AnalyticsPage() {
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
    return <div className="text-center py-12 text-red-600">Failed to load analytics</div>;
  }

  const audienceData = [
    { name: 'Talent', value: stats.talentCount },
    { name: 'Hiring', value: stats.hiringCount },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#111827]">Analytics</h1>
        <p className="text-[#6B7280] mt-2">Insights and trends from your waitlist</p>
      </div>

      {/* Audience Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-[#111827] mb-4">Audience Split</h2>
          <ResponsiveContainer width="100%" height={300}>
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

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-[#111827] mb-4">Signups Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.signupsByDate}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#0D9488" strokeWidth={2} dot={{ fill: '#0D9488' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Skills */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-bold text-[#111827] mb-4">Top Skills Demand</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats.topSkills} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis type="number" stroke="#6B7280" fontSize={12} />
            <YAxis type="category" dataKey="name" stroke="#6B7280" fontSize={12} width={100} />
            <Tooltip />
            <Bar dataKey="count" fill="#0D9488" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Countries */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-[#111827] mb-4">Geographic Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats.topCountries}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
            <YAxis stroke="#6B7280" fontSize={12} />
            <Tooltip />
            <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}