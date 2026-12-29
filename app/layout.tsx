import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script'; // ✅ Added Next.js Script component
import './globals.css';
import { ThemeProvider } from '@/components/shared/theme-provider';
import { Suspense } from 'react';
import { TrafficTracker } from '@/components/shared/TrafficTracker';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600'],
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TaapHire | Tap Into Talent',
  description: "International hiring, employment, and payroll for cross-border teams and talent.",
  keywords: ['remote work', 'international talent', 'cross-border hiring', 'jobs'],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* ✅ 1. Initialize dataLayer and gtag function */}
        <Script id="google-analytics-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>

        {/* ✅ 2. Load the Google Tag Manager script */}
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-5TF64SN6"
          strategy="afterInteractive"
        />
      </head>
      <body
        className={`${inter.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        {/* GlobalEventBanner disabled per request; keep component file for easy re-enable. */}
        {/* ✅ 3. Optional but recommended: GTM NoScript fallback for users with JS disabled */}
        <noscript>
          <iframe 
            src="https://www.googletagmanager.com/ns.html?id=GTM-5TF64SN6"
            height="0" 
            width="0" 
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>

        <Suspense fallback={null}>
          <TrafficTracker />
        </Suspense>

        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}