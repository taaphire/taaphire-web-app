'use client';

import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function TermsAndConditionsPage() {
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
          
          <h1 className="text-3xl md:text-4xl font-bold text-[#111827] dark:text-white mb-6">Terms and Conditions</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-6">
            <p>Welcome to TaapHire. By accessing or using our website and services, you agree to be bound by these Terms and Conditions. Please read them carefully.</p>
            
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">1. Acceptance of Terms</h2>
            <p>By creating an account on TaapHire, you confirm that you are at least 18 years old and have the legal capacity to enter into these terms. If you are acting on behalf of a company, you represent that you have the authority to bind that entity to these terms.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">2. User Accounts and Responsibilities</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate.</li>
              <li>You must not use the platform for any unlawful purpose or to violate any local, national, or international laws.</li>
            </ul>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">3. Platform Services</h2>
            <p>TaapHire acts as a facilitator connecting remote talent with employers. While we strive to verify users and facilitate secure contracts, TaapHire is not a party to the actual employment or contractor agreements between users. We are not liable for the actions, work quality, or payment disputes between talent and employers.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">4. Intellectual Property</h2>
            <p>All content, features, and functionality on the TaapHire platform (including text, graphics, logos, and software) are the exclusive property of TaapHire and are protected by international copyright, trademark, and other intellectual property laws.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">5. Limitation of Liability</h2>
            <p>To the maximum extent permitted by law, TaapHire shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or use, arising out of or in connection with these terms or your use of the platform.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">6. Governing Law</h2>
            <p>These Terms shall be governed by and construed in accordance with the laws of the Federal Republic of Nigeria, without regard to its conflict of law provisions.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">7. Contact Information</h2>
            <p>For any questions regarding these Terms, please contact us at:</p>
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