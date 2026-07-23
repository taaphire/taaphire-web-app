import Link from 'next/link';

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 group ${className}`}>
      <div className="w-8 h-8 bg-[#0D9488] rounded-lg flex items-center justify-center group-hover:bg-[#0F766E] transition-colors">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <span className="text-xl font-display font-bold text-[#111827] dark:text-white">
        Taap<span className="text-[#0D9488]">Hire</span>
      </span>
    </Link>
  );
}