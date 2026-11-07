'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTheme } from '@/components/shared/theme-provider';
import { Button } from '@/components/ui/button';

interface NavbarProps {
  audience?: 'talent' | 'hiring';
  setAudience?: (audience: 'talent' | 'hiring') => void;
}

export function Navbar({
  audience = 'talent',
  setAudience,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToHowItWorks = () => {
    if (window.location.pathname !== '/') {
      window.location.href = '/#how-it-works';
      return;
    }

    const element = document.getElementById('how-it-works');

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
      });
    }
  };

  return (
      <nav
        className={`fixed top-[96px] sm:top-[80px] left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 dark:bg-[#0B1121]/95 backdrop-blur-md shadow-sm'
            : 'bg-white dark:bg-[#0B1121]'
        }`}
      >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 relative z-10"
          >
            <Image
              src={
                resolvedTheme === 'dark'
                  ? '/TaapHire-Logo-Dark-BG.png'
                  : '/TaapHire-Logo-Light-BG.png'
              }
              alt="TaapHire - Tap into talent"
              width={180}
              height={100}
              priority
              className="w-[130px] sm:w-[160px] lg:w-[180px] h-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            <Link
              href="/about"
              className="text-gray-800 dark:text-gray-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-medium text-sm"
            >
              About
            </Link>

            <button
              onClick={scrollToHowItWorks}
              className="text-gray-600 dark:text-gray-300 hover:text-teal-800 dark:hover:text-teal-400 transition-colors font-medium text-sm"
            >
              How it works
            </button>

            <Link
              href="/knowledge-base"
              className="text-gray-600 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-medium text-sm"
            >
              Knowledge Base
            </Link>

            {/* ✅ ADDED: Contact Link */}
            <Link
              href="/contact"
              className="text-gray-600 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-medium text-sm"
            >
              Contact
            </Link>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle theme"
            >
              {resolvedTheme === 'dark' ? (
                <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>
          </div>

          {/* Audience Toggle + CTA */}
          <div className="hidden md:flex items-center gap-4">
            {setAudience && (
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-1">
                <button
                  onClick={() => setAudience('talent')}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    audience === 'talent'
                      ? 'bg-teal-500 text-white shadow-md'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  I'm Hiring
                </button>

                <button
                  onClick={() => setAudience('hiring')}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    audience === 'hiring'
                      ? 'bg-teal-500 text-white shadow-md'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  I'm Talent
                </button>
              </div>
            )}

            <div className="hidden md:flex items-center gap-4">
              <Link href="/auth/login">
                <Button variant="outline" className="border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10">
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden relative z-50 flex items-center justify-center w-11 h-11 rounded-lg text-gray-800 dark:text-white bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
aria-expanded={isMobileMenuOpen}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden py-4 border-t border-gray-200 dark:border-gray-700"
          >
            <div className="flex flex-col gap-4">
              <Link
                href="/about"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                About
              </Link>

              <button
                onClick={() => {
                  scrollToHowItWorks();
                  setIsMobileMenuOpen(false);
                }}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium text-left"
              >
                How it works
              </button>

              <Link
                href="/knowledge-base"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Knowledge Base
              </Link>

              {/* ✅ ADDED: Contact Link for Mobile */}
              <Link
                href="/contact"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Contact
              </Link>

              {/* Theme Toggle Mobile */}
              <button
                onClick={() => {
                  toggleTheme();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium text-left py-2"
              >
                {resolvedTheme === 'dark' ? (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                    </svg>
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                    <span>Dark Mode</span>
                  </>
                )}
              </button>

              {setAudience && (
                <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-1 mt-2">
                  <button
                    onClick={() => {
                      setAudience('talent');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex-1 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      audience === 'talent'
                        ? 'bg-teal-500 text-white'
                        : 'text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    I'm talent
                  </button>

                  <button
                    onClick={() => {
                      setAudience('hiring');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex-1 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      audience === 'hiring'
                        ? 'bg-teal-500 text-white'
                        : 'text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    I'm hiring
                  </button>
                </div>
              )}

              {/* Log In Button for Mobile */}
              <Link
                href="/auth/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="border border-teal-500 text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-6 py-3 rounded-lg font-semibold text-center transition-all"
              >
                 Log In
              </Link>

              <Link
                href="/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold text-center transition-all"
              >
                 Sign Up
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  );
}