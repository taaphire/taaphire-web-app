'use client';

import { useState } from 'react';
import { Hero } from '@/components/landing/hero';
import { AudienceToggle } from '@/components/landing/audience-toggle';
import { Features } from '@/components/landing/features';
import { SkillsShowcase } from '@/components/landing/skills-showcase';
import { WaitlistForm } from '@/components/landing/waitlist-form';
import { HowItWorks } from '@/components/landing/how-it-works';

export default function HomePage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('talent');

  return (
    <main className="min-h-screen bg-navy-950">
      <AudienceToggle audience={audience} setAudience={setAudience} />
      <Hero audience={audience} />
      <HowItWorks audience={audience} />
      <Features audience={audience} />
      <SkillsShowcase audience={audience} />
      <WaitlistForm audience={audience} />
    </main>
  );
}