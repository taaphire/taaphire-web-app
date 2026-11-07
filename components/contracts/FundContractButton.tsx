'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import posthog from 'posthog-js';

interface FundContractButtonProps {
  contractId: string;
  amount: number;
  currency: string;
  onSuccess?: () => void;
}

export function FundContractButton({ contractId, amount, currency, onSuccess }: FundContractButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleFund = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          provider: 'flutterwave',
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to initialize payment');
      }

      posthog.capture('contract_funding_started', {
        amount,
        currency,
        payment_provider: 'flutterwave',
      });

      // Redirect to Flutterwave payment page
      window.location.href = data.authorizationUrl;
    } catch (error) {
      console.error('Funding error:', error);
      alert('Failed to initiate payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleFund}
      disabled={loading}
      className="bg-[#0D9488] hover:bg-[#0F766E] text-white"
    >
      {loading ? 'Processing...' : `Fund Contract (${currency} ${amount})`}
    </Button>
  );
}