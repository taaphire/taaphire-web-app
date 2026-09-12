'use client';

import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export default function RefundPolicyPage() {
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
          
          <h1 className="text-3xl md:text-4xl font-bold text-[#111827] dark:text-white mb-6">Refund Policy</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-6">
            <p>At TaapHire, we strive to ensure complete satisfaction with our remote recruitment and talent management services. This Refund Policy outlines the conditions under which refunds may be issued.</p>
            
            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">1. General Refund Guidelines</h2>
            <p>Due to the nature of our services (connecting talent with employers and facilitating remote work contracts), <strong>all payments made to TaapHire are generally non-refundable</strong> once a service has been rendered or a contract has been activated.</p>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">2. Exceptions for Refunds</h2>
            <p>We may consider refund requests on a case-by-case basis under the following circumstances:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Duplicate Charges:</strong> If you were accidentally charged multiple times for the same service.</li>
              <li><strong>Service Failure:</strong> If TaapHire is unable to provide the core service paid for (e.g., a funded contract is canceled by the employer before any work begins, and no deliverables were submitted).</li>
              <li><strong>Unauthorized Transactions:</strong> If you can provide proof that a charge was made to your account without your authorization.</li>
            </ul>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">3. How to Request a Refund</h2>
            <p>To request a refund, please contact our support team within 14 days of the transaction date. Include your account email, the transaction ID, and a detailed explanation of your request.</p>
            <div className="bg-gray-100 dark:bg-gray-900 p-6 rounded-xl mt-4">
              <p className="mb-2"><strong>Email:</strong> <a href="mailto:hello@taaphire.com" className="text-[#0D9488] hover:underline">hello@taaphire.com</a></p>
              <p className="mb-2"><strong>Phone:</strong> <a href="tel:+2347017085741" className="text-[#0D9488] hover:underline">+234 701 708 5741</a></p>
              <p><strong>Address:</strong> 47 Aba Road, Umuahia, Abia State, Nigeria.</p>
            </div>

            <h2 className="text-xl font-bold text-[#111827] dark:text-white mt-8">4. Processing Time</h2>
            <p>Approved refunds will be processed within 7–14 business days. The funds will be returned to the original payment method used for the transaction. Please note that your bank or payment provider may take additional time to reflect the credit in your account.</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}