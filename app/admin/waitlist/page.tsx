'use client';

import { useEffect, useState } from 'react';

interface WaitlistEntry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  audience: string;
  skills: string[];
  company?: string;
  role?: string;
  yearsOfExperience?: string;
  linkedinUrl?: string;
  dribbbleUrl?: string;
  createdAt: string;
}

const experienceOptions = [
  { value: 'all', label: 'All Experience Levels' },
  { value: '0-1', label: '0-1 years' },
  { value: '1-2', label: '1-2 years' },
  { value: '2-3', label: '2-3 years' },
  { value: '3-5', label: '3-5 years' },
  { value: '5-7', label: '5-7 years' },
  { value: '7-10', label: '7-10 years' },
  { value: '10+', label: '10+ years' },
];

export default function WaitlistPage() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50',
        audience: audienceFilter,
        experience: experienceFilter,
        search,
      });

      const response = await fetch(`/api/admin/waitlist?${params}`);
      const data = await response.json();
      setEntries(data.data);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, audienceFilter, experienceFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;

    try {
      await fetch('/api/admin/waitlist', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Country',
      'Audience',
      'Skills',
      'Company',
      'Role',
      'Years of Experience',
      'LinkedIn',
      'Dribbble',
      'Date',
    ];
    const rows = entries.map((e) => [
      e.fullName,
      e.email,
      `${e.countryCode} ${e.phone}`,
      e.countryCode,
      e.audience,
      e.skills.join('; '),
      e.company || '',
      e.role || '',
      e.yearsOfExperience || '',
      e.linkedinUrl || '',
      e.dribbbleUrl || '',
      new Date(e.createdAt).toLocaleDateString(),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `waitlist-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#6B7280]">Waitlist Management</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-1 text-sm sm:text-base">Manage and export waitlist entries</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="w-full sm:w-auto bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 sm:px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-6 mb-6">
        <div className="flex flex-col gap-4">
          <form onSubmit={handleSearch} className="w-full">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm sm:text-base"
            />
          </form>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={audienceFilter}
              onChange={(e) => {
                setAudienceFilter(e.target.value);
                setPage(1);
              }}
              className="flex-1 px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm sm:text-base"
            >
              <option value="all">All Audiences</option>
              <option value="TALENT">Talent Only</option>
              <option value="HIRING">Hiring Only</option>
            </select>
            <select
              value={experienceFilter}
              onChange={(e) => {
                setExperienceFilter(e.target.value);
                setPage(1);
              }}
              className="flex-1 px-4 py-3 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm sm:text-base"
            >
              {experienceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table - Desktop */}
      <div className="hidden md:block bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12 text-[#6B7280] dark:text-gray-400">No entries found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F3F4F6] dark:bg-[#0B1121]">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Name</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Email</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Phone</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Audience</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Experience</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Skills</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Social</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Date</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151] dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-[#F9FAFB] dark:hover:bg-[#0B1121]">
                    <td className="py-4 px-6">
                      <div className="font-medium text-[#111827] dark:text-white">{entry.fullName}</div>
                      {entry.company && (
                        <div className="text-xs text-[#6B7280] dark:text-gray-400">{entry.company}</div>
                      )}
                      {entry.role && (
                        <div className="text-xs text-[#6B7280] dark:text-gray-400">{entry.role}</div>
                      )}
                    </td>
                    <td className="py-4 px-6 text-sm text-[#374151] dark:text-gray-300">{entry.email}</td>
                    <td className="py-4 px-6 text-sm text-[#374151] dark:text-gray-300">
                      {entry.countryCode} {entry.phone}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        entry.audience === 'TALENT'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {entry.audience}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-[#374151] dark:text-gray-300">
                      {entry.yearsOfExperience ? (
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-semibold">
                          {entry.yearsOfExperience} yrs
                        </span>
                      ) : (
                        <span className="text-[#6B7280] dark:text-gray-500 text-xs">N/A</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {entry.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-1 bg-[#CCFBF1] text-[#0F766E] text-xs rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {entry.skills.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-[#6B7280] dark:text-gray-400 text-xs rounded-full">
                            +{entry.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        {entry.linkedinUrl && (
                          <a
                            href={entry.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 hover:underline"
                            title={entry.linkedinUrl}
                          >
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                            </svg>
                            LinkedIn
                          </a>
                        )}
                        {entry.dribbbleUrl && (
                          <a
                            href={entry.dribbbleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-pink-600 hover:text-pink-700 hover:underline"
                            title={entry.dribbbleUrl}
                          >
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm8.167 5.833c1.077 1.391 1.769 3.068 1.958 4.885-2.417-.49-4.71-.575-6.83-.279-.26-.603-.535-1.193-.827-1.77 2.26-.922 4.062-2.072 5.699-3.436zM12 2.167c2.355 0 4.54.805 6.275 2.153-1.478 1.22-3.13 2.285-5.243 3.113-1.28-2.35-2.728-4.28-4.28-5.733.995-.343 2.063-.533 3.248-.533zM6.717 3.238c1.513 1.423 2.926 3.298 4.18 5.585-3.05.81-6.21.94-8.64.47.74-2.57 2.41-4.73 4.46-6.055zM2.167 12c0-.07.003-.14.005-.21 2.77.58 6.29.49 9.72-.44.24.47.47.95.69 1.44-3.39 1.07-6.24 3.24-8.4 6.37C2.91 17.44 2.167 14.81 2.167 12zm4.26 8.23c1.98-2.93 4.58-4.96 7.71-5.93.79 2.06 1.4 4.21 1.8 6.42-1.16.5-2.44.78-3.77.78-2.23 0-4.29-.73-5.94-1.97zm11.37.38c-.41-2.07-.98-4.08-1.72-6.01 1.93-.24 3.99-.11 6.18.43-.56 2.36-2.11 4.34-4.26 5.58z"/>
                            </svg>
                            Dribbble
                          </a>
                        )}
                        {!entry.linkedinUrl && !entry.dribbbleUrl && (
                          <span className="text-xs text-[#6B7280] dark:text-gray-500">None</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-[#6B7280] dark:text-gray-400">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12 text-[#6B7280] dark:text-gray-400">No entries found</div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-[#111827] dark:text-white">{entry.fullName}</h3>
                  {entry.company && <p className="text-xs text-[#6B7280]">{entry.company}</p>}
                  {entry.role && <p className="text-xs text-[#6B7280]">{entry.role}</p>}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  entry.audience === 'TALENT'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-orange-100 text-orange-700'
                }`}>
                  {entry.audience}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-[#374151] dark:text-gray-300">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className="truncate">{entry.email}</span>
                </div>
                <div className="flex items-center gap-2 text-[#374151] dark:text-gray-300">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>{entry.countryCode} {entry.phone}</span>
                </div>
                {entry.yearsOfExperience && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">Experience:</span>
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-semibold">
                      {entry.yearsOfExperience} yrs
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {entry.skills.slice(0, 3).map((skill) => (
                  <span key={skill} className="px-2 py-1 bg-[#CCFBF1] text-[#0F766E] text-xs rounded-full">
                    {skill}
                  </span>
                ))}
                {entry.skills.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-[#6B7280] dark:text-gray-400 text-xs rounded-full">
                    +{entry.skills.length - 3}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                <span className="text-xs text-[#6B7280] dark:text-gray-400">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="text-red-600 hover:text-red-700 text-sm font-medium px-3 py-1"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 sm:px-4 py-2 bg-white dark:bg-[#111827] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 text-sm sm:text-base"
          >
            Previous
          </button>
          <span className="px-3 sm:px-4 py-2 text-sm text-[#6B7280] dark:text-gray-400">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 sm:px-4 py-2 bg-white dark:bg-[#111827] text-[#111827] dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 text-sm sm:text-base"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}