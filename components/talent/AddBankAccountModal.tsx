'use client';
import { useState } from 'react';
import { BANK_CONFIGS } from '@/lib/config/bank-config';

export default function AddBankAccountModal({ talentId, onClose, onSuccess }: any) {
  const [countryCode, setCountryCode] = useState('NG');
  const [formData, setFormData] = useState({ bankName: '', accountNumber: '', accountName: '', bankCode: '', swiftCode: '', isDefault: false });
  const [loading, setLoading] = useState(false);

  const config = BANK_CONFIGS[countryCode];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/talent/bank-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ talentId, country: countryCode, currency: config.currency, ...formData }),
      });
      if (res.ok) {
        onSuccess();
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 max-w-md w-full border border-gray-200 dark:border-gray-800">
        <h3 className="text-xl font-bold mb-4">Add Bank Account</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Country</label>
            <select className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700" 
              value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
              {Object.entries(BANK_CONFIGS).map(([code, cfg]) => (
                <option key={code} value={code}>{cfg.country} ({cfg.currency})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Bank Name</label>
            <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700" 
              value={formData.bankName} onChange={(e) => setFormData({...formData, bankName: e.target.value})} />
          </div>
          <div>
            <label className="text-sm font-medium">Account Number</label>
            <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700" 
              value={formData.accountNumber} onChange={(e) => setFormData({...formData, accountNumber: e.target.value})} />
          </div>
          <div>
            <label className="text-sm font-medium">Account Holder Name</label>
            <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700" 
              value={formData.accountName} onChange={(e) => setFormData({...formData, accountName: e.target.value})} />
          </div>
          {config.requiresBankCode && (
            <div>
              <label className="text-sm font-medium">Bank Code</label>
              <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700" 
                value={formData.bankCode} onChange={(e) => setFormData({...formData, bankCode: e.target.value})} />
            </div>
          )}
          {config.requiresSwift && (
            <div>
              <label className="text-sm font-medium">SWIFT / BIC Code</label>
              <input required className="w-full mt-1 p-2 rounded-lg border dark:bg-[#111827] dark:border-gray-700" 
                value={formData.swiftCode} onChange={(e) => setFormData({...formData, swiftCode: e.target.value})} />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={formData.isDefault} onChange={(e) => setFormData({...formData, isDefault: e.target.checked})} />
            Set as default withdrawal account
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 border rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-[#0D9488] text-white rounded-lg hover:bg-[#0F766E]">
              {loading ? 'Saving...' : 'Save Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}