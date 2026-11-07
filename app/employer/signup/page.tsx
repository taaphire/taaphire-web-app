'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, CheckCircle2, AlertCircle, Building2, Globe, Mail, Lock, User, Plus } from 'lucide-react';
import posthog from 'posthog-js';

// Comprehensive list of countries in the world with flags
const countryList = [
  { code: 'AF', name: 'Afghanistan', flag: '🇦🇫' }, { code: 'AL', name: 'Albania', flag: '🇦🇱' },
  { code: 'DZ', name: 'Algeria', flag: '🇩🇿' }, { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' }, { code: 'AT', name: 'Austria', flag: '🇦🇹' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' }, { code: 'BE', name: 'Belgium', flag: '🇧🇪' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' }, { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'CN', name: 'China', flag: '🇨🇳' }, { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰' }, { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮' }, { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' }, { code: 'GH', name: 'Ghana', flag: '🇬🇭' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷' }, { code: 'HK', name: 'Hong Kong', flag: '🇭🇰' },
  { code: 'IN', name: 'India', flag: '🇮🇳' }, { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪' }, { code: 'IL', name: 'Israel', flag: '🇮🇱' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' }, { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪' }, { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' }, { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' }, { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴' }, { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'PE', name: 'Peru', flag: '🇵🇪' }, { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱' }, { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' }, { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' }, { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' }, { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' }, { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
  { code: 'TZ', name: 'Tanzania', flag: '🇹🇿' }, { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷' }, { code: 'UG', name: 'Uganda', flag: '🇺🇬' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' }, { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'US', name: 'United States', flag: '🇺🇸' }, { code: 'VN', name: 'Vietnam', flag: '🇻🇳' },
  { code: 'ZW', name: 'Zimbabwe', flag: '🇿🇼' }, { code: 'ZM', name: 'Zambia', flag: '🇿🇲' },
  { code: 'RW', name: 'Rwanda', flag: '🇷🇼' }, { code: 'SN', name: 'Senegal', flag: '🇸🇳' },
  { code: 'CI', name: "Côte d'Ivoire", flag: '🇨🇮' }, { code: 'CM', name: 'Cameroon', flag: '🇨🇲' },
  { code: 'ET', name: 'Ethiopia', flag: '🇪🇹' }, { code: 'MW', name: 'Malawi', flag: '🇲🇼' },
  { code: 'BW', name: 'Botswana', flag: '🇧🇼' }, { code: 'NA', name: 'Namibia', flag: '🇳🇦' },
  { code: 'MZ', name: 'Mozambique', flag: '🇲🇿' }, { code: 'MA', name: 'Morocco', flag: '🇲🇦' },
  // Note: Add more countries here as needed, this covers the vast majority of global business registrations
];

const commonIndustries = [
  "Technology", "Finance", "Healthcare", "Education", "E-commerce", 
  "Manufacturing", "Real Estate", "Consulting", "Marketing", "Retail",
  "Logistics", "Agriculture", "Energy", "Media", "Hospitality", "Legal", "Non-Profit"
];

export default function EmployerSignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Step 1: Company Details
  const [formData, setFormData] = useState({
    companyName: '',
    billingEmail: '',
    companySize: '',
    industry: '',
    country: '',
    website: '',
  });

  // Step 2: Account Creation
  const [accountData, setAccountData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Country Dropdown State
  const [countrySearch, setCountrySearch] = useState('');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  // Industry Dropdown State
  const [industrySearch, setIndustrySearch] = useState('');
  const [isIndustryDropdownOpen, setIsIndustryDropdownOpen] = useState(false);
  const industryDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
      if (industryDropdownRef.current && !industryDropdownRef.current.contains(event.target as Node)) {
        setIsIndustryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = countryList.filter(c => 
    c.name.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const filteredIndustries = commonIndustries.filter(i => 
    i.toLowerCase().includes(industrySearch.toLowerCase())
  );

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    // ✅ Updated validation: Company Size and Industry are now mandatory
    if (!formData.companyName || !formData.country || !formData.billingEmail || !formData.companySize || !formData.industry) {
      setError('Please fill in all required company fields.');
      return;
    }
    setError('');
    setAccountData(prev => ({ ...prev, email: formData.billingEmail })); // Pre-fill email for step 2
    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (accountData.password !== accountData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (accountData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const payload = { ...formData, ...accountData };
      const res = await fetch('/api/employer/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        posthog.capture('employer_signup_completed', {
          company_size: formData.companySize,
        });
        router.push(`/employer/login?registered=true&email=${encodeURIComponent(accountData.email)}`);
      } else {
        setError(data.error || 'Failed to create account');
      }
    } catch (error) {
      console.error('Employer signup error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] flex flex-col">
      <div className="p-6">
        <Logo />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl bg-white dark:bg-[#111827] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          
          {/* Progress Bar */}
          <div className="bg-gray-50 dark:bg-[#0B1121] px-8 py-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-4">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-colors ${step >= 1 ? 'bg-[#0D9488] text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>1</div>
              <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 rounded-full">
                <div className={`h-full rounded-full transition-all duration-500 ${step >= 2 ? 'w-full bg-[#0D9488]' : 'w-0'}`} />
              </div>
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-colors ${step >= 2 ? 'bg-[#0D9488] text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>2</div>
            </div>
            <div className="flex justify-between mt-2 text-xs font-medium text-[#6B7280] dark:text-gray-400">
              <span>Company Details</span>
              <span>Account Setup</span>
            </div>
          </div>

          <div className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-[#111827] dark:text-white mb-2">
                {step === 1 ? 'Tell us about your company' : 'Create your admin account'}
              </h1>
              <p className="text-[#6B7280] dark:text-gray-400 text-sm">
                {step === 1 ? 'Set up your company profile to start hiring compliantly.' : 'Secure your account with a strong password and MFA.'}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleNextStep} className="space-y-5">
                {/* 1. Company Name */}
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Company Name *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input required value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} className="pl-10" placeholder="Company Inc." />
                  </div>
                </div>

                {/* 2. Billing Email */}
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Company Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input required type="email" value={formData.billingEmail} onChange={(e) => setFormData({ ...formData, billingEmail: e.target.value })} className="pl-10" placeholder="email@mycompany.com" />
                  </div>
                </div>

                {/* 3. Company Size & Country */}
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    {/* ✅ Made Mandatory */}
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Company Size *</label>
                    <select 
                      required 
                      value={formData.companySize} 
                      onChange={(e) => setFormData({ ...formData, companySize: e.target.value })} 
                      className="w-full px-4 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] outline-none transition-all text-sm"
                    >
                      <option value="">Select size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-500">201-500 employees</option>
                      <option value="500+">500+ employees</option>
                    </select>
                  </div>
                  
                  <div className="relative" ref={countryDropdownRef}>
                    <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Country of Registration *</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                      <input
                        type="text"
                        value={countrySearch || formData.country}
                        onChange={(e) => {
                          setCountrySearch(e.target.value);
                          setFormData({ ...formData, country: '' });
                          setIsCountryDropdownOpen(true);
                        }}
                        onFocus={() => setIsCountryDropdownOpen(true)}
                        placeholder="Search country..."
                        className="w-full pl-10 pr-10 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] outline-none transition-all text-sm"
                      />
                      {formData.country && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg pointer-events-none">
                          {countryList.find(c => c.name === formData.country)?.flag}
                        </span>
                      )}
                    </div>
                    
                    {isCountryDropdownOpen && (
                      <div className="absolute z-50 w-full mt-1 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                        {filteredCountries.length === 0 ? (
                          <div className="p-3 text-sm text-gray-500 dark:text-gray-400 text-center">No countries found</div>
                        ) : (
                          filteredCountries.map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, country: c.name });
                                setCountrySearch(c.name);
                                setIsCountryDropdownOpen(false);
                              }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm text-[#111827] dark:text-white"
                            >
                              <span className="text-lg">{c.flag}</span>
                              <span>{c.name}</span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Industry (Searchable + Add Custom) */}
                <div className="relative" ref={industryDropdownRef}>
                  {/* ✅ Made Mandatory */}
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Industry *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
                    <input
                      type="text"
                      required
                      value={industrySearch || formData.industry}
                      onChange={(e) => {
                        setIndustrySearch(e.target.value);
                        setIsIndustryDropdownOpen(true);
                      }}
                      onFocus={() => setIsIndustryDropdownOpen(true)}
                      placeholder="Search or add industry..."
                      className="w-full pl-10 pr-10 py-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#0D9488]/20 focus:border-[#0D9488] outline-none transition-all text-sm"
                    />
                    {formData.industry && !commonIndustries.includes(formData.industry) && (
                       <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#0D9488] font-medium pointer-events-none">Custom</span>
                    )}
                  </div>
                  
                  {isIndustryDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                      {filteredIndustries.length === 0 && industrySearch ? (
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, industry: industrySearch });
                            setIsIndustryDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm text-[#0D9488] font-medium"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add "{industrySearch}" as custom industry</span>
                        </button>
                      ) : (
                        <>
                          {filteredIndustries.map((ind) => (
                            <button
                              key={ind}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, industry: ind });
                                setIndustrySearch(ind);
                                setIsIndustryDropdownOpen(false);
                              }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm text-[#111827] dark:text-white"
                            >
                              <span>{ind}</span>
                            </button>
                          ))}
                          {industrySearch && !filteredIndustries.includes(industrySearch) && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, industry: industrySearch });
                                setIsIndustryDropdownOpen(false);
                              }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm text-[#0D9488] font-medium border-t border-gray-100 dark:border-gray-800"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Add "{industrySearch}" as custom industry</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* 5. Website (Optional) */}
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Website <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input type="url" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} className="pl-10" placeholder="https://mycompany.com" />
                  </div>
                </div>

                <div className="pt-4">
                  <Button type="submit" className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 text-base font-semibold flex items-center justify-center gap-2">
                    Continue to Account Setup
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleFinalSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input required type="email" value={accountData.email} onChange={(e) => setAccountData({ ...accountData, email: e.target.value })} className="pl-10" placeholder="you@company.com" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Username *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input required value={accountData.username} onChange={(e) => setAccountData({ ...accountData, username: e.target.value })} className="pl-10" placeholder="johndoe_acme" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input required type={showPassword ? 'text' : 'password'} value={accountData.password} onChange={(e) => setAccountData({ ...accountData, password: e.target.value })} className="pl-10 pr-10" placeholder="Min. 8 characters" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0D9488] transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input required type={showConfirmPassword ? 'text' : 'password'} value={accountData.confirmPassword} onChange={(e) => setAccountData({ ...accountData, confirmPassword: e.target.value })} className={`pl-10 pr-10 ${accountData.confirmPassword && accountData.password !== accountData.confirmPassword ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`} placeholder="Re-enter password" />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0D9488] transition-colors">
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {accountData.confirmPassword && accountData.password !== accountData.confirmPassword && (
                    <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Passwords do not match</p>
                  )}
                </div>

                <div className="pt-4 space-y-3">
                  <Button type="submit" disabled={isLoading || accountData.password !== accountData.confirmPassword} className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white py-6 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Complete Setup
                      </>
                    )}
                  </Button>
                  
                  <button type="button" onClick={() => setStep(1)} className="w-full text-sm text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488] transition-colors">
                    ← Back to Company Details
                  </button>
                </div>
              </form>
            )}

            <p className="text-center text-sm text-[#6B7280] dark:text-gray-400 mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
              Already have an account?{' '}
              <Link href="/employer/login" className="text-[#0D9488] hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}