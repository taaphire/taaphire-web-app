'use client';

import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-[#0B1121] pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white dark:bg-[#111827] rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 md:p-12">
          <Link href="/" className="text-[#0D9488] hover:underline text-sm mb-6 inline-block flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
          
          <h1 className="text-3xl md:text-4xl font-bold text-[#111827] dark:text-white mb-6">Privacy Policy</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-6">
            <p>At TaapHire, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our remote recruitment platform.</p>
            
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">1. Information We Collect</h2>
            <p>We collect information you provide directly to us, such as when you create an account, update your profile, apply for jobs, or contact us. This includes:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Personal Information:</strong> Name, email address, phone number, and physical address.</li>
              <li><strong>Professional Information:</strong> Resume, work history, skills, portfolio links, and expected salary.</li>
              <li><strong>Verification Data:</strong> Government ID and liveness check data for identity verification.</li>
            </ul>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Facilitate matches between talent and employers.</li>
              <li>Process payments and manage your TaapHire wallet.</li>
              <li>Verify your identity to maintain platform trust and safety.</li>
              <li>Send you important updates, newsletters, and marketing communications (which you can opt out of).</li>
            </ul>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">3. Data Sharing and Disclosure</h2>
            <p>We do not sell your personal data. We may share your information with:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Employers:</strong> Only the professional profile information you choose to make visible to them.</li>
              <li><strong>Service Providers:</strong> Trusted third parties who assist us in operating our platform (e.g., payment processors like Flutterwave, identity verification services).</li>
              <li><strong>Legal Requirements:</strong> If required to do so by law or in response to valid requests by public authorities.</li>
            </ul>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">4. Data Security</h2>
            <p>We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">5. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at:</p>
            <div className="bg-gray-100 dark:bg-gray-900 p-6 rounded-xl mt-4">
              <p className="mb-2"><strong>Email:</strong> <a href="mailto:hello@taaphire.com" className="text-[#0D9488] hover:underline">hello@taaphire.com</a></p>
              <p className="mb-2"><strong>Phone:</strong> <a href="tel:+2347017085741" className="text-[#0D9488] hover:underline">+234 701 708 5741</a></p>
              <p><strong>Address:</strong> 47 Aba Road, Umuahia, Abia State, Nigeria.</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}