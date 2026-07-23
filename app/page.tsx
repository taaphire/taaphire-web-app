'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { SkillsShowcase } from '@/components/landing/skills-showcase';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('talent');

  return (
    <main className="min-h-screen bg-white dark:bg-[#0B1121]">
      <Navbar audience={audience} setAudience={setAudience} />
      <Hero audience={audience} />
      <HowItWorks audience={audience} />
      <Features audience={audience} />
      <SkillsShowcase />
      
      {/* REPLACED WAITLIST FORM WITH DIRECT SIGNUP CTA */}
      <section className="py-20 bg-gradient-to-r from-[#0D9488] to-[#0F766E]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of verified talents and global employers using TaapHire to hire, work, and get paid compliantly.
          </p>
          <Link href="/signup">
            <Button className="bg-white text-[#0D9488] hover:bg-gray-100 px-8 py-6 text-lg font-semibold shadow-lg">
              Sign Up Now
            </Button>
          </Link>
        </div>
      </section>
      
      <Footer />
    </main>
  );
}