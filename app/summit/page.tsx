import { Metadata } from 'next';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export const metadata: Metadata = {
  title: 'Taap Summit 2026 | Tap Into Talent',
  description:
    'Join the premier event for remote work, African talent, and the future of hiring.',
};

export default function SummitPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] pt-[52px]">

      {/* Standard Navigation */}
      <Navbar />

      <main className="flex-grow">

        {/* Hero Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-8 md:py-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-[#111827] dark:text-white mb-6">
            Taap Summit 2026
          </h1>
        </section>

        {/* Luma Registration Section */}
        <section className="w-full max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 pb-16 md:pb-20">

          {/* Mobile-Friendly Registration CTA */}
          <div className="text-center mb-6">
            <a
              href="https://luma.com/482c80ux"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 sm:px-8 py-4 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-extrabold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Register for Taap Summit 2026
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </a>

            <p className="text-sm sm:text-base font-medium text-gray-600 dark:text-gray-400 mt-3">
              Or complete your registration using the form below.
            </p>
          </div>

          {/* Luma Registration Widget */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-1.5 sm:p-3 overflow-hidden">
            <iframe
              src="https://luma.com/embed/event/evt-iEfRrWxUxAxzy4v/simple"
              className="block w-full h-[700px] sm:h-[500px] lg:h-[450px] rounded-xl border-0"
              allow="fullscreen; payment"
              title="Taap Summit 2026 Event Registration"
            />
          </div>

          {/* Fallback Registration Link */}
          <div className="text-center mt-8 px-2">
            <h3 className="text-lg sm:text-xl font-bold text-gray-700 dark:text-gray-200">
              Having trouble viewing the event widget?{' '}
              <a
                href="https://luma.com/482c80ux"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[#0D9488] hover:text-[#0F766E] hover:underline font-extrabold transition-colors"
              >
                Register directly on Luma
              </a>
            </h3>
          </div>

        </section>

      </main>

      {/* Standard Footer */}
      <Footer />

    </div>
  );
}