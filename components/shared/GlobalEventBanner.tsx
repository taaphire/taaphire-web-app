'use client';

import Link from 'next/link';

export function GlobalEventBanner() {
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-[#0D9488] via-[#14B8A6] to-[#0D9488] text-white text-sm font-medium overflow-hidden border-b border-[#0F766E] shadow-lg">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
      
      {/* Floating particles animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-10 w-2 h-2 bg-white/30 rounded-full animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-1/3 left-1/4 w-1.5 h-1.5 bg-white/20 rounded-full animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-2/3 left-1/2 w-2 h-2 bg-white/25 rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-20px) translateX(10px); opacity: 0; }
        }
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-4">
          {/* Premium pulsing badge - smaller on mobile */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 backdrop-blur-sm px-2.5 sm:px-3 py-1 rounded-full border border-white/20">
            <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-white"></span>
            </span>
            <span className="font-bold text-[10px] sm:text-xs tracking-wide uppercase bg-gradient-to-r from-white to-teal-100 bg-clip-text text-transparent whitespace-nowrap">
              TAAP SUMMIT 2026  | 20, NOV. 2026 | 6PM WAT (8PM EAT)
            </span>
          </div>

          {/* Animated text with gradient - smaller on mobile */}
          <p className="text-[10px] sm:text-sm font-semibold text-center bg-gradient-to-r from-white via-teal-100 to-white bg-clip-text text-transparent animate-gradient leading-tight">
            Hiring Africa Without Borders.
          </p>
          
          {/* Premium CTA Button - smaller on mobile */}
          <Link 
            href="/summit" 
            className="group inline-flex items-center gap-1.5 sm:gap-2 bg-white text-[#0F766E] px-3 sm:px-5 py-1.5 sm:py-2 rounded-full font-bold text-[10px] sm:text-xs uppercase tracking-wide hover:bg-teal-50 transition-all shadow-lg hover:shadow-xl hover:scale-105 whitespace-nowrap border-2 border-white/50"
          >
            <span>Book Your Spot Now</span>
            <svg className="w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
}