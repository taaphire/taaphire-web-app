'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface WithdrawalFormProps {
  talentId: string;
  walletBalance: number;
  currency: string;
}

export function WithdrawalForm({ talentId, walletBalance, currency }: WithdrawalFormProps) {
  const [amount, setAmount] = useState('');
  const [bankAccountId, setBankAccountId] = useState('');
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBankAccounts();
  }, [talentId]);

  const fetchBankAccounts = async () => {
    const res = await fetch(`/api/talent/bank-accounts?talentId=${talentId}`);
    const data = await res.json();
    setBankAccounts(data.accounts || []);
    if (data.accounts?.length > 0) {
      setBankAccountId(data.accounts[0].id);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const withdrawAmount = parseFloat(amount);
    
    if (withdrawAmount > walletBalance) {
      setError('Insufficient balance');
      setLoading(false);
      return;
    }

    const fee = withdrawAmount * 0.01; // 1%
    const netAmount = withdrawAmount - fee;

    try {
      const res = await fetch('/api/talent/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          talentId,
          amount: withdrawAmount,
          bankAccountId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Withdrawal failed');
      }

      alert(`Withdrawal successful!\nAmount: ${currency} ${withdrawAmount}\nFee: ${currency} ${fee.toFixed(2)}\nYou'll receive: ${currency} ${netAmount.toFixed(2)}`);
      
      setAmount('');
      // Refresh wallet balance (you can emit an event or use React Query)
      window.location.reload();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
      <h3 className="text-lg font-bold text-[#111827] dark:text-white mb-4">
        Withdraw Funds
      </h3>

      <div className="mb-4 p-4 bg-[#0D9488]/10 rounded-lg border border-[#0D9488]/20">
        <p className="text-sm text-[#6B7280] dark:text-gray-400">Available Balance</p>
        <p className="text-2xl font-bold text-[#0D9488]">
          {currency} {walletBalance.toFixed(2)}
        </p>
      </div>

      <form onSubmit={handleWithdraw} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">
            Amount ({currency})
          </label>
          <input
            type="number"
            step="0.01"
            min="1"
            max={walletBalance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#0D9488] outline-none"
            placeholder="0.00"
            required
          />
          {amount && (
            <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">
              Fee (1%): {currency} {(parseFloat(amount) * 0.01).toFixed(2)} | 
              You'll receive: {currency} {(parseFloat(amount) * 0.99).toFixed(2)}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#111827] dark:text-white mb-1">
            Bank Account
          </label>
          <select
            value={bankAccountId}
            onChange={(e) => setBankAccountId(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#0D9488] outline-none"
          >
            {bankAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.bankName} (****{account.accountNumber?.slice(-4)}) - {account.currency}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={loading || !amount || parseFloat(amount) <= 0}
          className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold py-3"
        >
          {loading ? 'Processing...' : 'Withdraw'}
        </Button>
      </form>
    </div>
  );
}