'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from '@/components/ui/country-code-select';

// 1. MAKE SURE THIS IS AT THE TOP OF YOUR FILE
const COUNTRY_MAP: Record<string, string> = {
  '+1': 'United States',
  '+234': 'Nigeria',
  '+44': 'United Kingdom',
  '+91': 'India',
  '+61': 'Australia',
  '+49': 'Germany',
  '+33': 'France',
  '+86': 'China',
  '+81': 'Japan',
  '+351': 'Portugal',
  '+55': 'Brazil',
  '+27': 'South Africa',
  '+20': 'Egypt',
  '+212': 'Morocco',
  '+237': 'Cameroon',
  '+254': 'Kenya',
  '+231': 'Liberia',
  '+225': 'Ivory Coast',
  '+233': 'Ghana',
  '+255': 'Tanzania',
  '+263': 'Zimbabwe',
  '+220': 'Gambia',
  '+221': 'Senegal',
  '+251': 'Ethiopia',
  '+252': 'Somalia',
  '+256': 'Uganda',
  '+260': 'Zambia',
  '+264': 'Namibia',
  '+267': 'Botswana',
  '+268': 'Eswatini',
  '+269': 'Comoros',
  '+242': 'Congo',
  '+243': 'Democratic Republic of the Congo',
  '+244': 'Angola',
  '+245': 'Guinea-Bissau',
  '+248': 'Seychelles',
  '+249': 'Sudan',
  '+222': 'Mauritania',
  '+223': 'Mali',
  '+224': 'Guinea',
  '+226': 'Burkina Faso',
  '+227': 'Niger',
  '+228': 'Togo',
  '+229': 'Benin',
  '+250': 'Rwanda',
  '+253': 'Djibouti',
  '+261': 'Madagascar',
  '+262': 'Mauritius',
  '+265': 'Malawi',
  '+266': 'Lesotho',
  '+290': 'Saint Helena',
  '+291': 'Eritrea',
  '+297': 'Aruba',
  '+298': 'Faroe Islands',
  '+299': 'Greenland',
};

interface BasicInfoStepProps {
  data: any;
  onChange: (field: string, value: any) => void;
  onNext: () => void;
}

// 2. USE THE INTERFACE CLEANLY
export function BasicInfoStep({ data, onChange, onNext }: BasicInfoStepProps) {
  const isValid = data.email && data.phone && data.countryCode;

  // Auto-fill country when country code changes
  const handleCountryCodeChange = (code: string) => {
    onChange('countryCode', code);
    const countryName = COUNTRY_MAP[code] || '';
    if (countryName) {
      onChange('country', countryName);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6 md:p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2">
          Basic Information
        </h2>
        <p className="text-[#6B7280] dark:text-gray-400">
          This information helps us match you with the right opportunities
        </p>
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Email Address <span className="text-red-500">*</span>
          </label>
          <Input
            type="email"
            value={data.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3">
            <CountryCodeSelect
              value={data.countryCode}
              onChange={handleCountryCodeChange}
              className="bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
            />
            <Input
              type="tel"
              value={data.phone}
              onChange={(e) => onChange('phone', e.target.value.replace(/\D/g, ''))}
              placeholder="8012345678"
              className="flex-1 bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Full Name
          </label>
          <Input
            type="text"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="Amara Okafor"
            className="w-full bg-white dark:bg-[#0B1121] border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
            Country
          </label>
          <Input
            type="text"
            value={data.country}
            readOnly
            className="w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white cursor-not-allowed"
            placeholder="Auto-filled from country code"
          />
          <p className="mt-1 text-xs text-[#6B7280] dark:text-gray-400">
            Automatically detected from your phone number
          </p>
        </div>
      </div>

      <div className="mt-10 flex justify-end">
        <Button
          onClick={onNext}
          disabled={!isValid}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base font-semibold"
        >
          Continue to Skills
        </Button>
      </div>
    </div>
  );
}