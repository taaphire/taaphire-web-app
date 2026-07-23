'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from '@/components/ui/country-code-select';

interface BasicInfoStepProps {
  data: any;
  onChange: (field: string, value: any) => void;
  onNext: () => void;
}

export function BasicInfoStep({ data, onChange, onNext }: BasicInfoStepProps) {
  const isValid = data.email && data.phone && data.countryCode;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
        Basic Information
      </h2>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Email Address *
          </label>
          <Input
            type="email"
            value={data.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="you@example.com"
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Phone Number *
          </label>
          <div className="flex gap-3">
            <CountryCodeSelect
              value={data.countryCode}
              onChange={(code) => onChange('countryCode', code)}
            />
            <Input
              type="tel"
              value={data.phone}
              onChange={(e) => onChange('phone', e.target.value.replace(/\D/g, ''))}
              placeholder="8012345678"
              className="flex-1"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Full Name
          </label>
          <Input
            type="text"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Country
          </label>
          <Input
            type="text"
            value={data.country}
            onChange={(e) => onChange('country', e.target.value)}
            placeholder="Nigeria"
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Button
          onClick={onNext}
          disabled={!isValid}
          className="bg-teal-500 hover:bg-teal-600 text-white px-8"
        >
          Continue to Skills
        </Button>
      </div>
    </div>
  );
}