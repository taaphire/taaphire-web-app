'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
  const [audience, setAudience] = useState<'talent' | 'hiring'>('hiring');

  const coreValues = [
    {
      title: 'Compliance Without Complexity',
      desc: 'Hiring across borders should not require building a legal and administrative infrastructure in every country. We simplify the employment process so companies can expand with confidence.',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
          />
        </svg>
      ),
      accent: '#0D9488',
    },
    {
      title: 'Built for Africa',
      desc: 'Africa is not one market. Each country has its own employment rules, payroll requirements, currencies, and statutory obligations. Our infrastructure is designed around that reality.',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 12h18M12 3v18M5.64 5.64l12.72 12.72M18.36 5.64L5.64 18.36"
          />
        </svg>
      ),
      accent: '#F97316',
    },
    {
      title: 'People First, Technology Enabled',
      desc: 'Technology handles the complexity, but employment is ultimately about people. We combine modern infrastructure with responsive support for companies and their employees.',
      icon: (
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      ),
      accent: '#FBBF24',
    },
  ];

  return (
    <main className="min-h-screen bg-white dark:bg-[#0B1121]">
      <Navbar audience={audience} setAudience={setAudience} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#0D9488]/5 dark:bg-[#0D9488]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-[#0D9488] rounded-full animate-pulse"></span>
            <span>About TaapHire</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-display font-extrabold text-[#111827] dark:text-white leading-[1.1] mb-6">
            The employment infrastructure for{' '}
            <span className="text-[#0D9488]">hiring across Africa</span>
          </h1>

          <p className="text-xl text-[#374151] dark:text-gray-400 max-w-3xl mx-auto">
            TaapHire helps global companies hire and employ African talent
            without the complexity of establishing local entities. We handle
            the employment infrastructure so companies can focus on building
            great teams.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-6 bg-[#F3F4F6] dark:bg-[#111827]/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">

            {/* Mission */}
            <div className="bg-white dark:bg-[#0B1121] border border-gray-200 dark:border-gray-800 rounded-2xl p-10 hover:border-[#0D9488]/50 transition-all">
              <div className="w-14 h-14 bg-[#0D9488] rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-[#0D9488]/20">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>

              <div className="text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] uppercase tracking-wider mb-3">
                Our Mission
              </div>

              <h3 className="text-2xl md:text-3xl font-display font-bold text-[#111827] dark:text-white mb-4 leading-tight">
                Make hiring across Africa simple, compliant, and accessible.
              </h3>

              <p className="text-[#6B7280] dark:text-gray-400">
                We help companies access exceptional African professionals
                while providing the employment infrastructure needed to hire
                compliantly across borders — from contracts and onboarding to
                payroll and workforce administration.
              </p>
            </div>

            {/* Vision */}
            <div className="bg-white dark:bg-[#0B1121] border border-gray-200 dark:border-gray-800 rounded-2xl p-10 hover:border-[#F97316]/50 transition-all">
              <div className="w-14 h-14 bg-[#F97316] rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-[#F97316]/20">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>

              <div className="text-xs font-semibold text-[#F97316] uppercase tracking-wider mb-3">
                Our Vision
              </div>

              <h3 className="text-2xl md:text-3xl font-display font-bold text-[#111827] dark:text-white mb-4 leading-tight">
                Make Africa the easiest place to build a global team.
              </h3>

              <p className="text-[#6B7280] dark:text-gray-400">
                We envision a future where companies anywhere in the world
                can hire exceptional professionals across Africa without
                being held back by borders, fragmented employment systems,
                or the cost of establishing local entities.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Why TaapHire Exists */}
      <section className="py-20 px-6 bg-white dark:bg-[#0B1121]">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            <div>
              <div className="text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] uppercase tracking-wider mb-3">
                Our Why
              </div>

              <h2 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white mb-6">
                Why TaapHire Exists
              </h2>

              <div className="space-y-5 text-[#374151] dark:text-gray-400 text-lg leading-relaxed">
                <p>
                  Africa has a growing pool of highly skilled professionals,
                  and companies around the world are increasingly looking
                  beyond their traditional hiring markets.
                </p>

                <p className="text-[#111827] dark:text-white font-semibold">
                  The challenge is not always finding talent. It is employing
                  that talent compliantly.
                </p>

                <p>
                  Different countries mean different employment laws, payroll
                  systems, tax requirements, statutory contributions,
                  contracts, currencies, and administrative processes.
                </p>

                <p>
                  TaapHire exists to simplify that complexity. We provide the
                  employment infrastructure that connects global companies
                  with African talent while handling the operational
                  requirements of employing people locally.
                </p>
              </div>
            </div>

            {/* EOR Value Cards */}
            <div className="bg-[#F3F4F6] dark:bg-[#111827] rounded-2xl p-8 border border-gray-200 dark:border-gray-800">
              <div className="grid grid-cols-2 gap-6">

                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#0D9488] mb-2">
                    EOR
                  </div>
                  <div className="text-sm text-[#6B7280] dark:text-gray-400">
                    Employer of Record infrastructure
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#F97316] mb-2">
                    Africa
                  </div>
                  <div className="text-sm text-[#6B7280] dark:text-gray-400">
                    Built around African markets
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#0D9488] mb-2">
                    Payroll
                  </div>
                  <div className="text-sm text-[#6B7280] dark:text-gray-400">
                    Managed employee payments
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-4xl font-display font-bold text-[#F97316] mb-2">
                    Compliance
                  </div>
                  <div className="text-sm text-[#6B7280] dark:text-gray-400">
                    Local employment administration
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 px-6 bg-[#F3F4F6] dark:bg-[#111827]/30">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-16">
            <div className="text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] uppercase tracking-wider mb-3">
              What We Stand For
            </div>

            <h2 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white">
              Our Core Values
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {coreValues.map((value, index) => (
              <div
                key={value.title}
                className="bg-white dark:bg-[#0B1121] border border-gray-200 dark:border-gray-800 rounded-2xl p-8 hover:border-[#0D9488]/50 dark:hover:border-[#0D9488]/50 transition-all hover:-translate-y-1 hover:shadow-xl"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg"
                  style={{
                    backgroundColor: value.accent,
                    boxShadow: `0 10px 25px -5px ${value.accent}40`,
                  }}
                >
                  {value.icon}
                </div>

                <h3 className="text-xl font-display font-bold text-[#111827] dark:text-white mb-3 leading-tight">
                  {value.title}
                </h3>

                <p className="text-[#6B7280] dark:text-gray-400 leading-relaxed">
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-white dark:bg-[#0B1121]">
        <div className="max-w-4xl mx-auto text-center">

          <h2 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white mb-6">
            Ready to build your team in Africa?
          </h2>

          <p className="text-lg text-[#6B7280] dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Tell us who you need to hire and where you want to build your
            team. TaapHire can help you navigate the employment process
            without setting up a local entity.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/signup">
              <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-base">
                Start Hiring in Africa →
              </Button>
            </Link>

            <Link href="/contact">
              <Button
                variant="outline"
                className="border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 px-8 py-6 text-base"
              >
                Talk to TaapHire
              </Button>
            </Link>
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}
