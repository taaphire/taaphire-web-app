'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Search, Download, ChevronLeft, ChevronRight, User, Building2, 
  MapPin, Calendar, Mail, XCircle, Check, ChevronDown, Eye, X
} from 'lucide-react';

const countryData: Record<string, { name: string; flag: string }> = {
  '+234': { name: 'Nigeria', flag: '🇳🇬' },
  '+254': { name: 'Kenya', flag: '🇰🇪' },
  '+233': { name: 'Ghana', flag: '🇬🇭' },
  '+27': { name: 'South Africa', flag: '🇿🇦' },
  '+263': { name: 'Zimbabwe', flag: '🇿🇼' },
  '+260': { name: 'Zambia', flag: '🇿🇲' },
  '+256': { name: 'Uganda', flag: '🇺' },
  '+250': { name: 'Rwanda', flag: '🇼' },
  '+255': { name: 'Tanzania', flag: '🇹🇿' },
  '+20': { name: 'Egypt', flag: '🇬' },
  '+212': { name: 'Morocco', flag: '🇲🇦' },
  '+237': { name: 'Cameroon', flag: '🇨🇲' },
  '+225': { name: "Côte d'Ivoire", flag: '🇨🇮' },
  '+221': { name: 'Senegal', flag: '🇸🇳' },
  '+251': { name: 'Ethiopia', flag: '🇪' },
};

interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  country: string;
  profileLevel: string;
  completionPercentage: number;
  experience: string;
  createdAt: string;
  isVerified: boolean;
  audience: 'TALENT' | 'HIRING';
  bio?: string;
  skills?: string[];
  hourlyRate?: string;
  availability?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
}

function SearchableCountrySelect({ 
  value, 
  onChange, 
  countries 
}: { 
  value: string; 
  onChange: (val: string) => void;
  countries: { code: string; name: string; flag: string }[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.includes(searchQuery)
  );

  const selectedCountry = countries.find(c => c.code === value);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm"
      >
        <span className="truncate">
          {selectedCountry ? `${selectedCountry.flag} ${selectedCountry.name}` : 'All Countries'}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-64 overflow-hidden">
          <div className="p-2 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-[#111827] z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-[#0B1121] border border-gray-200 dark:border-gray-700 rounded-md text-[#111827] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]"
              />
            </div>
          </div>

          <div className="overflow-y-auto max-h-48">
            <button
              type="button"
              onClick={() => { onChange(''); setIsOpen(false); setSearchQuery(''); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                value === '' ? 'bg-[#0D9488]/10 text-[#0D9488]' : 'text-[#111827] dark:text-white'
              }`}
            >
              <span className="flex-1 text-sm font-medium">All Countries</span>
              {value === '' && <Check className="w-4 h-4 text-[#0D9488]" />}
            </button>

            {filteredCountries.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">No countries found</div>
            ) : (
              filteredCountries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => { onChange(country.code); setIsOpen(false); setSearchQuery(''); }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                    value === country.code ? 'bg-[#0D9488]/10 text-[#0D9488]' : 'text-[#111827] dark:text-white'
                  }`}
                >
                  <span className="text-lg leading-none">{country.flag}</span>
                  <span className="flex-1 text-sm font-medium">{country.name}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{country.code}</span>
                  {value === country.code && <Check className="w-4 h-4 text-[#0D9488]" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ✅ NEW: View Details Modal Component
function ViewDetailsModal({ 
  profile, 
  onClose 
}: { 
  profile: Profile; 
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#111827] dark:text-white">Profile Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Header Info */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0D9488] to-[#0F766E] flex items-center justify-center text-white font-bold text-2xl">
              {profile.fullName?.charAt(0) || '?'}
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#111827] dark:text-white">{profile.fullName || 'Unnamed'}</h3>
              <div className="flex items-center gap-2 mt-1">
                {profile.audience === 'TALENT' ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-medium">
                    <User className="w-3 h-3" /> Talent
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-full text-xs font-medium">
                    <Building2 className="w-3 h-3" /> Employer
                  </span>
                )}
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  profile.profileLevel === 'PROFILE_COMPLETE' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                  profile.profileLevel === 'PROFILE_BASIC' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400'
                }`}>
                  {profile.profileLevel?.replace('_', ' ') || 'Registered'}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Email</label>
              <p className="text-sm text-[#111827] dark:text-white font-medium">{profile.email}</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Phone</label>
              <p className="text-sm text-[#111827] dark:text-white font-medium">
                {profile.countryCode && profile.phone ? `${profile.countryCode} ${profile.phone}` : 'Not provided'}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Location</label>
              <p className="text-sm text-[#111827] dark:text-white font-medium">
                {countryData[profile.countryCode]?.name || profile.country || 'Unknown'}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Joined</label>
              <p className="text-sm text-[#111827] dark:text-white font-medium">
                {new Date(profile.createdAt).toLocaleDateString('en-US', { 
                  month: 'short', day: 'numeric', year: 'numeric' 
                })} at {new Date(profile.createdAt).toLocaleTimeString('en-US', { 
                  hour: '2-digit', minute: '2-digit' 
                })}
              </p>
            </div>
          </div>

          {/* Profile Completion */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Profile Completion</label>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#0D9488] rounded-full transition-all"
                  style={{ width: `${profile.completionPercentage}%` }}
                />
              </div>
              <span className="text-sm font-bold text-[#111827] dark:text-white">{profile.completionPercentage}%</span>
            </div>
          </div>

          {/* Talent-Specific Fields */}
          {profile.audience === 'TALENT' && (
            <>
              {profile.experience && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Experience Level</label>
                  <p className="text-sm text-[#111827] dark:text-white font-medium">{profile.experience}</p>
                </div>
              )}
              {profile.bio && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Bio</label>
                  <p className="text-sm text-[#111827] dark:text-white">{profile.bio}</p>
                </div>
              )}
              {profile.skills && profile.skills.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Skills</label>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-medium rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(profile.hourlyRate || profile.availability) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.hourlyRate && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Hourly Rate</label>
                      <p className="text-sm text-[#111827] dark:text-white font-medium">${profile.hourlyRate}/hr</p>
                    </div>
                  )}
                  {profile.availability && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Availability</label>
                      <p className="text-sm text-[#111827] dark:text-white font-medium capitalize">{profile.availability.toLowerCase().replace('_', ' ')}</p>
                    </div>
                  )}
                </div>
              )}
              {(profile.linkedinUrl || profile.portfolioUrl) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profile.linkedinUrl && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">LinkedIn</label>
                      <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[#0D9488] hover:underline font-medium">
                        View Profile →
                      </a>
                    </div>
                  )}
                  {profile.portfolioUrl && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Portfolio</label>
                      <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[#0D9488] hover:underline font-medium">
                        View Portfolio →
                      </a>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium text-[#374151] dark:text-gray-300">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSignupsPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [selectedAudience, setSelectedAudience] = useState<'all' | 'TALENT' | 'HIRING'>('all');
  
  const [selectedProfiles, setSelectedProfiles] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  
  // ✅ NEW: View details modal state
  const [viewingProfile, setViewingProfile] = useState<Profile | null>(null);
  
  const itemsPerPage = 20;

  useEffect(() => {
    fetchSignups();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [profiles, searchQuery, selectedCountry, selectedExperience, selectedAudience]);

  const fetchSignups = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await fetch('/api/admin/signups');
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Signups API error:', res.status, errorText);
        setFetchError(`Failed to load signups (Status: ${res.status}). Please ensure the /api/admin/signups route exists.`);
        setProfiles([]);
        return;
      }
      
      const data = await res.json();
      console.log('✅ Signups loaded:', data.length, 'profiles');
      
      if (!Array.isArray(data)) {
        console.error('Expected array but got:', typeof data);
        setFetchError('Invalid data format received from API.');
        setProfiles([]);
        return;
      }
      
      setProfiles(data);
    } catch (error) {
      console.error('Error fetching signups:', error);
      setFetchError('Network error. Please check your connection and try again.');
      setProfiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...profiles];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.fullName?.toLowerCase().includes(query) || p.email?.toLowerCase().includes(query)
      );
    }
    if (selectedCountry) {
      filtered = filtered.filter(p => p.countryCode === selectedCountry);
    }
    if (selectedExperience && selectedAudience === 'TALENT') {
      filtered = filtered.filter(p => p.experience === selectedExperience);
    }
    if (selectedAudience !== 'all') {
      filtered = filtered.filter(p => p.audience === selectedAudience);
    }
    
    setFilteredProfiles(filtered);
    setCurrentPage(1);
  };

  const toggleProfileSelection = (id: string) => {
    const newSelected = new Set(selectedProfiles);
    newSelected.has(id) ? newSelected.delete(id) : newSelected.add(id);
    setSelectedProfiles(newSelected);
  };

  const selectAll = () => {
    setSelectedProfiles(selectedProfiles.size === filteredProfiles.length ? new Set() : new Set(filteredProfiles.map(p => p.id)));
  };

  const handleSendEmail = async () => {
    try {
      const recipients = filteredProfiles.filter(p => selectedProfiles.has(p.id));
      const response = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: recipients.map(r => ({ email: r.email, name: r.fullName })),
          subject: emailSubject,
          body: emailBody,
        }),
      });
      
      if (response.ok) {
        alert(`Email sent to ${recipients.length} recipient(s)!`);
        setShowEmailModal(false);
        setEmailSubject('');
        setEmailBody('');
        setSelectedProfiles(new Set());
      } else {
        alert('Failed to send email');
      }
    } catch (error) {
      console.error('Email error:', error);
      alert('Failed to send email');
    }
  };

  const exportToCSV = () => {
    const headers = ['Type', 'Full Name', 'Email', 'Country', 'Phone', 'Experience', 'Level', 'Joined'];
    const rows = filteredProfiles.map(p => [
      p.audience,
      p.fullName,
      p.email,
      p.country,
      `${p.countryCode} ${p.phone}`,
      p.experience || 'N/A',
      p.profileLevel,
      new Date(p.createdAt).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taaphire-signups-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const paginatedProfiles = filteredProfiles.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredProfiles.length / itemsPerPage);
  const experienceLevels = ['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'EXPERT'];
  
  const uniqueCountryCodes = Array.from(new Set(profiles.map(p => p.countryCode).filter(Boolean)));
  const countryList = uniqueCountryCodes
    .map(code => ({
      code,
      name: countryData[code]?.name || code,
      flag: countryData[code]?.flag || '🌍'
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (isLoading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0D9488] border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => window.history.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Signups Management</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {filteredProfiles.length} total signups ({profiles.filter(p => p.audience === 'TALENT').length} talent, {profiles.filter(p => p.audience === 'HIRING').length} employers)
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={exportToCSV} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium text-[#374151] dark:text-gray-300">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          {selectedProfiles.size > 0 && (
            <button onClick={() => setShowEmailModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#0D9488] text-white rounded-lg hover:bg-[#0F766E] transition-colors text-sm font-medium">
              <Mail className="w-4 h-4" /> Email Selected ({selectedProfiles.size})
            </button>
          )}
        </div>
      </div>

      {fetchError && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400 font-medium">{fetchError}</p>
          <button 
            onClick={fetchSignups} 
            className="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm" 
            />
          </div>

          <select 
            value={selectedAudience} 
            onChange={(e) => setSelectedAudience(e.target.value as any)} 
            className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm"
          >
            <option value="all" className="text-[#111827] dark:text-white bg-white dark:bg-[#0B1121]">All Audiences</option>
            <option value="TALENT" className="text-[#111827] dark:text-white bg-white dark:bg-[#0B1121]">Talent Only</option>
            <option value="HIRING" className="text-[#111827] dark:text-white bg-white dark:bg-[#0B1121]">Employers Only</option>
          </select>

          <SearchableCountrySelect
            value={selectedCountry}
            onChange={setSelectedCountry}
            countries={countryList}
          />

          {selectedAudience !== 'HIRING' && (
            <select 
              value={selectedExperience} 
              onChange={(e) => setSelectedExperience(e.target.value)} 
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] text-sm"
            >
              <option value="" className="text-[#111827] dark:text-white bg-white dark:bg-[#0B1121]">All Experience Levels</option>
              {experienceLevels.map(level => (
                <option key={level} value={level} className="text-[#111827] dark:text-white bg-white dark:bg-[#0B1121]">{level}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-[#0B1121] border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-4 text-left"><input type="checkbox" checked={selectedProfiles.size === filteredProfiles.length && filteredProfiles.length > 0} onChange={selectAll} className="rounded border-gray-300 text-[#0D9488] focus:ring-[#0D9488]" /></th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Profile</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Location</th>
                {/* ✅ REMOVED: Experience and Level columns */}
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {paginatedProfiles.map((profile) => (
                <tr key={profile.id} className="hover:bg-gray-50 dark:hover:bg-[#0B1121]/50 transition-colors">
                  <td className="px-6 py-4"><input type="checkbox" checked={selectedProfiles.has(profile.id)} onChange={() => toggleProfileSelection(profile.id)} className="rounded border-gray-300 text-[#0D9488] focus:ring-[#0D9488]" /></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0D9488] to-[#0F766E] flex items-center justify-center text-white font-bold text-sm">{profile.fullName?.charAt(0) || '?'}</div>
                      <div>
                        <div className="font-semibold text-[#111827] dark:text-white">{profile.fullName || 'Unnamed'}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {profile.audience === 'TALENT' ? <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded text-[10px] font-medium"><User className="w-3 h-3" /> Talent</span> : <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded text-[10px] font-medium"><Building2 className="w-3 h-3" /> Employer</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-[#111827] dark:text-white">{profile.email}</div>
                    {profile.phone && <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{profile.countryCode} {profile.phone}</div>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-[#374151] dark:text-gray-300">
                        {countryData[profile.countryCode]?.name || profile.country || 'Unknown'}
                      </span>
                    </div>
                  </td>
                  {/* ✅ REMOVED: Experience and Level columns */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 text-sm text-[#111827] dark:text-white font-medium">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(profile.createdAt).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 ml-6">
                        {new Date(profile.createdAt).toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </td>
                  {/* ✅ NEW: View Details Button */}
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setViewingProfile(profile)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#0D9488]/10 dark:bg-[#0D9488]/20 text-[#0D9488] hover:bg-[#0D9488]/20 dark:hover:bg-[#0D9488]/30 rounded-lg transition-colors text-xs font-medium"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {paginatedProfiles.length === 0 && !fetchError && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4"><Search className="w-8 h-8 text-gray-400" /></div>
            <h3 className="text-lg font-semibold text-[#111827] dark:text-white mb-2">No signups found</h3>
            <p className="text-gray-600 dark:text-gray-400">Try adjusting your filters or search query</p>
          </div>
        )}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400">Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredProfiles.length)} of {filteredProfiles.length} results</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
              <span className="px-4 py-2 text-sm font-medium text-[#111827] dark:text-white">Page {currentPage} of {totalPages}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>

      {/* ✅ NEW: View Details Modal */}
      {viewingProfile && (
        <ViewDetailsModal 
          profile={viewingProfile} 
          onClose={() => setViewingProfile(null)} 
        />
      )}

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#111827] dark:text-white">Send Bulk Email</h2>
              <button onClick={() => setShowEmailModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><XCircle className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Subject</label>
                <input type="text" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488]" placeholder="Email subject..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Message</label>
                <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={8} className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] resize-none" placeholder="Write your message here..." />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowEmailModal(false)} className="px-6 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium text-[#374151] dark:text-gray-300">Cancel</button>
              <button onClick={handleSendEmail} disabled={!emailSubject || !emailBody} className="px-6 py-2.5 bg-[#0D9488] text-white rounded-lg hover:bg-[#0F766E] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                <Mail className="w-4 h-4" /> Send to {selectedProfiles.size} Recipients
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}