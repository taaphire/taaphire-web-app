'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('talent');

  return (
    <main className="min-h-screen bg-white">
      <Navbar audience={audience} setAudience={setAudience} />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-display font-bold text-[#111827] mb-6">
            Building the future of <span className="text-[#0D9488]">African talent</span>
          </h1>
          <p className="text-xl text-[#374151]">
            Connecting world-class opportunities with Africa's most talented remote and creative professionals
          </p>
        </div>
      </section>

      {/* Why TapHire Exists */}
      <section className="py-20 px-6 bg-[#F3F4F6]">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-display font-bold text-[#111827] mb-6">Why TapHire Exists</h2>
              <div className="space-y-4 text-[#374151]">
                <p>
                  Africa produces some of the world's most talented remote workers, yet accessing global opportunities remains unnecessarily difficult. Existing platforms are built for Western markets, charge prohibitive fees, or lack the infrastructure to support compliant cross-border employment.
                </p>
                <p>
                  We're changing that. TapHire is built from the ground up for African professionals and the companies that want to hire them — with mobile-first design, local payment support, and built-in Employer of Record infrastructure.
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#0D9488] mb-2">109M</div>
                  <div className="text-sm text-[#6B7280]">Internet users in Nigeria</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#F97316] mb-2">17.5M</div>
                  <div className="text-sm text-[#6B7280]">Online professionals</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#0D9488] mb-2">3-10x</div>
                  <div className="text-sm text-[#6B7280]">Income multiplier</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#F97316] mb-2">48hrs</div>
                  <div className="text-sm text-[#6B7280]">Average hiring time</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#F3F4F6] border border-gray-200 rounded-xl p-8">
              <div className="w-12 h-12 bg-[#0D9488] rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-display font-bold text-[#111827] mb-4">Our Mission</h3>
              <p className="text-[#374151]">
                To connect Africa's most talented remote and creative professionals with world-class opportunities — making it simple, fast, and trustworthy for companies everywhere to tap into African talent.
              </p>
            </div>

            <div className="bg-[#F3F4F6] border border-gray-200 rounded-xl p-8">
              <div className="w-12 h-12 bg-[#F97316] rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-display font-bold text-[#111827] mb-4">Our Vision</h3>
              <p className="text-[#374151]">
                To become Africa's #1 platform for remote and creative talent — where every skilled African professional can access global work, and every forward-thinking company can discover exceptional talent with a single tap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 px-6 bg-[#F3F4F6]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-[#111827] text-center mb-12">Core Values</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Trust First', desc: 'Every profile verified. Every transaction protected.', icon: '🔒' },
              { title: 'Talent is Everywhere', desc: 'Geography is not a barrier to greatness.', icon: '🌍' },
              { title: 'Simplicity Wins', desc: 'If it needs an explanation, redesign it.', icon: '✨' },
              { title: 'Africa-Built, World-Ready', desc: 'Mobile-first, data-light, Naira-friendly.', icon: '📱' },
              { title: 'Speed of Opportunity', desc: 'A great match made quickly changes a life.', icon: '⚡' },
              { title: 'Excellence Always', desc: 'We celebrate African excellence, not struggle.', icon: '🏆' },
            ].map((value) => (
              <div key={value.title} className="bg-white border border-gray-200 rounded-xl p-6 hover:border-[#0D9488]/50 transition-all">
                <div className="text-3xl mb-4">{value.icon}</div>
                <h3 className="text-lg font-display font-bold text-[#111827] mb-2">{value.title}</h3>
                <p className="text-[#6B7280] text-sm">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-display font-bold text-[#111827] mb-6">Join us in building the future</h2>
          <p className="text-[#374151] mb-8">
            Whether you're talent looking for opportunities or a company seeking exceptional professionals, we'd love to hear from you.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/?audience=talent#waitlist">
              <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8">
                Join Talent Waitlist
              </Button>
            </Link>
            <Link href="/?audience=hiring#waitlist">
              <Button variant="outline" className="border-gray-300 text-[#111827] hover:bg-gray-50 px-8">
                Join Company Waitlist
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}