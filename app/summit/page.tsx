import { Metadata } from 'next';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';

export const metadata: Metadata = {
  title: 'TaapHire Summit 2026 | Tap Into Talent',
  description: 'Join the premier event for remote work, African talent, and the future of hiring.',
};

export default function SummitPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F4F6] to-[#CCFBF1] dark:from-[#111827] dark:to-[#0B1121] pt-[52px]">
      {/* Standard Navigation (GlobalEventBanner sits above this via layout.tsx) */}
      <Navbar />

      <main className="flex-grow">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-8 md:py-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0D9488] dark:text-[#2DD4BF] text-sm font-semibold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0D9488] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0D9488]"></span>
            </span>
            Live Event Registration
          </div>
          
          <h1 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white mb-6">
            TaapHire Summit 2026
          </h1>
          
          {/* <p className="text-lg md:text-xl text-[#6B7280] dark:text-gray-400 max-w-2xl mx-auto mb-10">
            Connect with top employers, discover cutting-edge remote work trends, and unlock your next big career opportunity.
          </p> */}
        </div>

        {/* Luma Embed Section */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-2 md:p-4 overflow-hidden">
            
            {/* Responsive 4:3 Aspect Ratio Container for Luma */}
            <div className="relative w-full" style={{ paddingBottom: '75%' }}>
              <iframe
                src="https://luma.com/embed/event/evt-iEfRrWxUxAxzy4v/simple"
                className="absolute top-0 left-0 w-full h-full rounded-xl"
                frameBorder="0"
                allow="fullscreen; payment"
                aria-hidden="false"
                tabIndex={0}
                title="TaapHire Summit Event Registration"
              />
            </div>
            
          </div>
          
          {/* Fallback Link */}
          <div className="text-center mt-8">
            <h3 className="text-lg sm:text-xl font-bold text-gray-700 dark:text-gray-200">
                Having trouble viewing the event widget?{' '}
                <a 
                    href="https://lu.ma/evt-iEfRrWxUxAxzy4v" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-[#0D9488] hover:text-[#0F766E] hover:underline font-extrabold transition-colors"
                >
                    Register directly on Luma
                </a>
            </h3>
          </div>
        </div>
      </main>

      {/* Standard Footer */}
      <Footer />
    </div>
  );
}