import Link from 'next/link';

export function GlobalEventBanner() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] border-b border-[#0f4f4a] bg-[#0b3f3b] text-white">
      <div className="mx-auto flex min-h-[52px] max-w-7xl flex-col items-center justify-center gap-2 px-4 py-2 text-center sm:flex-row sm:gap-4 sm:px-6 lg:px-8">
        <p className="text-xs font-medium tracking-wide text-teal-50 sm:text-sm">
          <span className="font-semibold text-white">Taap Summit 2026</span>
          <span className="mx-2 text-teal-200/70" aria-hidden="true">•</span>
          <span>20 Nov 2026, 6:00 PM WAT</span>
          <span className="hidden text-teal-100/90 md:inline"> — international hiring, without borders.</span>
        </p>
        <Link
          href="/summit"
          className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          Reserve a seat
        </Link>
      </div>
    </div>
  );
}
