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
  createdAt: string;
}

export default function WaitlistPage() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50',
        audience: audienceFilter,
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
  }, [page, audienceFilter]);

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
    const headers = ['Name', 'Email', 'Phone', 'Country', 'Audience', 'Skills', 'Company', 'Date'];
    const rows = entries.map((e) => [
      e.fullName,
      e.email,
      `${e.countryCode} ${e.phone}`,
      e.countryCode,
      e.audience,
      e.skills.join('; '),
      e.company || '',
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
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#111827]">Waitlist Management</h1>
          <p className="text-[#6B7280] mt-2">Manage and export waitlist entries</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
        >
          <span>📥</span> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]"
            />
          </form>
          <select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]"
          >
            <option value="all">All Audiences</option>
            <option value="TALENT">Talent Only</option>
            <option value="HIRING">Hiring Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12 text-[#6B7280]">No entries found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F3F4F6]">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Name</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Email</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Phone</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Audience</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Skills</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Date</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-[#374151]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="border-t border-gray-100 hover:bg-[#F9FAFB]">
                    <td className="py-4 px-6">
                      <div className="font-medium text-[#111827]">{entry.fullName}</div>
                      {entry.company && (
                        <div className="text-xs text-[#6B7280]">{entry.company}</div>
                      )}
                    </td>
                    <td className="py-4 px-6 text-sm text-[#374151]">{entry.email}</td>
                    <td className="py-4 px-6 text-sm text-[#374151]">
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
                          <span className="px-2 py-1 bg-gray-100 text-[#6B7280] text-xs rounded-full">
                            +{entry.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-[#6B7280]">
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-[#6B7280]">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}