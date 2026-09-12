'use client';

import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-[#0B1121] pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-[#111827] dark:text-white mb-6">
              Get in <span className="text-[#0D9488]">Touch</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Have questions about TaapHire? We're here to help you tap into talent. Reach out to our support team.
            </p>
          </div>

          {/* Contact Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {/* Email Card */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-8 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488] dark:hover:border-[#0D9488] transition-all hover:shadow-xl group">
              <div className="w-16 h-16 bg-[#0D9488]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-3">Email Us</h3>
              <a href="mailto:hello@taaphire.com" className="text-[#0D9488] hover:text-[#0F766E] font-medium text-lg block mb-2">
                hello@taaphire.com
              </a>
              <p className="text-sm text-gray-500 dark:text-gray-400">We typically respond within 24 hours</p>
            </div>

            {/* Phone Card */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-8 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488] dark:hover:border-[#0D9488] transition-all hover:shadow-xl group">
              <div className="w-16 h-16 bg-[#0D9488]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-3">Call Us</h3>
              <a href="tel:+2347017085741" className="text-[#0D9488] hover:text-[#0F766E] font-medium text-lg block mb-2">
                +234 701 708 5741
              </a>
              <p className="text-sm text-gray-500 dark:text-gray-400">Mon - Fri, 9:00 AM - 5:00 PM (WAT)</p>
            </div>

            {/* Location Card */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl p-8 border border-gray-200 dark:border-gray-800 hover:border-[#0D9488] dark:hover:border-[#0D9488] transition-all hover:shadow-xl group">
              <div className="w-16 h-16 bg-[#0D9488]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-3">Visit Us</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-2">47 Aba Road,</p>
              <p className="text-gray-600 dark:text-gray-300">Umuahia, Abia State,<br />Nigeria</p>
            </div>
          </div>

          {/* Additional Info */}
          <div className="bg-gradient-to-br from-[#0D9488] to-[#0F766E] rounded-2xl p-8 md:p-12 text-white text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to tap into talent?</h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              Join thousands of African professionals and world-class employers on TaapHire.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/signup" 
                className="bg-white text-[#0D9488] hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Started Free
              </Link>
              <Link 
                href="/knowledge-base" 
                className="border-2 border-white text-white hover:bg-white/10 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}