import { DesignLabTemplates } from '@/components/design-lab/templates';
import { ThemeSwitch } from '@/components/ds';

export const metadata = {
  title: 'Design Lab | TaapHire',
  description: 'UI component templates and design rules for TaapHire.',
};

export default function DesignLabPage() {
  return (
    <main className="min-h-screen bg-page text-ink">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-ink">
              TaapHire UI Foundation
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Design lab templates
            </h1>
            <p className="mt-3 text-sm leading-7 text-ink-muted sm:text-base">
              Small template reference for choosing the base UI direction. Components follow the same rules for color,
              spacing, states, motion, accessibility, and responsiveness. Pick the preferred patterns here, then reuse them
              across the product by placement only.
            </p>
          </div>
          <ThemeSwitch />
        </header>

        <DesignLabTemplates />
      </div>
    </main>
  );
}
