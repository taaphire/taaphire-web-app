'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm'
          : 'bg-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              src="/TaapHire_New_Logo.png"
              alt="TaapHire - Tap into talent"
              width={120}
              height={40}
              className="transition-transform group-hover:scale-105"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            <Link
              href="/about"
              className="text-gray-800 hover:text-teal-600 transition-colors font-medium text-sm"
            >
              About
            </Link>

            <button
              onClick={scrollToHowItWorks}
              className="text-gray-600 hover:text-teal-800 transition-colors font-medium text-sm"
            >
              How it works
            </button>

            <Link
              href="/knowledge-base"
              className="text-gray-600 hover:text-teal-600 transition-colors font-medium text-sm"
            >
              Knowledge Base
            </Link>
          </div>

          {/* Audience Toggle + CTA */}
          <div className="hidden md:flex items-center gap-4">
            {setAudience && (
              <div className="flex items-center bg-gray-100 rounded-full p-1">
                <button
                  onClick={() => setAudience('talent')}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    audience === 'talent'
                      ? 'bg-teal-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  I'm talent
                </button>

                <button
                  onClick={() => setAudience('hiring')}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    audience === 'hiring'
                      ? 'bg-teal-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  I'm hiring
                </button>
              </div>
            )}

            <Link
              href="#waitlist"
              className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition-all hover:shadow-lg hover:shadow-teal-500/25"
            >
              Join waitlist
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-600 hover:text-gray-900"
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
            className="md:hidden py-4 border-t border-gray-200"
          >
            <div className="flex flex-col gap-4">
              <Link
                href="/about"
                className="text-gray-600 hover:text-gray-900 transition-colors font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                About
              </Link>

              <button
                onClick={() => {
                  scrollToHowItWorks();
                  setIsMobileMenuOpen(false);
                }}
                className="text-gray-600 hover:text-gray-900 transition-colors font-medium text-left"
              >
                How it works
              </button>

              <Link
                href="/knowledge-base"
                className="text-gray-600 hover:text-gray-900 transition-colors font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Knowledge Base
              </Link>

              {setAudience && (
                <div className="flex items-center bg-gray-100 rounded-full p-1 mt-2">
                  <button
                    onClick={() => {
                      setAudience('talent');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex-1 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      audience === 'talent'
                        ? 'bg-teal-500 text-white'
                        : 'text-gray-600'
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
                        : 'text-gray-600'
                    }`}
                  >
                    I'm hiring
                  </button>
                </div>
              )}

              <Link
                href="#waitlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold text-center transition-all"
              >
                Join waitlist
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  );
}