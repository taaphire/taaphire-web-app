'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import posthog from 'posthog-js';
import { getUserSession } from '@/lib/auth';

export function TrafficTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const session = getUserSession();
    if (session) {
      posthog.identify(session.userId, {
        email: session.email,
        username: session.username,
      });
    }
  }, []);

  useEffect(() => {
    const utmSource = searchParams.get('utm_source');
    const utmMedium = searchParams.get('utm_medium');
    const utmCampaign = searchParams.get('utm_campaign');
    const ref = searchParams.get('ref'); // For talent referral links

    // Only save if we have new attribution data
    if (utmSource || utmMedium || utmCampaign || ref) {
      const attribution = {
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        ref: ref,
        landingUrl: typeof window !== 'undefined' ? window.location.href : '',
        timestamp: new Date().toISOString(),
      };
      
      // Save to localStorage so it survives navigation to /signup
      localStorage.setItem('taaphire_traffic_attribution', JSON.stringify(attribution));
      
      console.log('🎯 Traffic Attribution Captured:', attribution);
    }
  }, [searchParams]);

  return null; // This component renders nothing
}