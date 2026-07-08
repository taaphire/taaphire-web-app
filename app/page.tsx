'use client';

import { useState } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { SkillsShowcase } from '@/components/landing/skills-showcase';
import { WaitlistForm } from '@/components/landing/waitlist-form';

export default function HomePage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('talent');

  return (
    <main className="min-h-screen bg-navy-950">
      <Navbar audience={audience} setAudience={setAudience} />
      <Hero audience={audience} />
      <Features audience={audience} />
      <SkillsShowcase />
      <WaitlistForm audience={audience} />
      <Footer />
    </main>
  );
}