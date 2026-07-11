'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/waitlist', label: 'Waitlist', icon: '📋' },
    { href: '/admin/analytics', label: 'Analytics', icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0D9488] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">T</span>
          </div>
          <div>
            <div className="font-bold text-[#111827]">TaapHire</div>
            <div className="text-xs text-[#6B7280]">Admin Panel</div>
          </div>
        </Link>
        
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6 text-[#374151]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-50 
          transition-all duration-300
          lg:top-0 lg:h-full
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
          w-64
        `}
      >
        {/* Desktop Logo - Hidden on mobile */}
        <div className={`hidden lg:flex items-center gap-3 p-6 border-b border-gray-200 transition-all duration-300 ${
          isCollapsed ? 'px-4' : 'p-6'
        }`}>
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0D9488] rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            {!isCollapsed && (
              <div className="transition-opacity duration-300">
                <div className="font-bold text-[#111827]">TaapHire</div>
                <div className="text-xs text-[#6B7280]">Admin Panel</div>
              </div>
            )}
          </Link>
        </div>

        {/* Toggle Button - Desktop Only */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full items-center justify-center shadow-sm hover:bg-gray-50 transition-colors z-50"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg 
            className={`w-4 h-4 text-[#6B7280] transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <nav className="p-4 space-y-1 pt-20 lg:pt-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 py-3 rounded-lg transition-all duration-300
                  ${isActive 
                    ? 'bg-[#0D9488]/10 text-[#0D9488] font-semibold' 
                    : 'text-[#374151] hover:bg-[#F3F4F6] hover:text-[#0D9488]'
                  }
                  ${isCollapsed ? 'px-3 justify-center' : 'px-4'}
                `}
                title={isCollapsed ? item.label : undefined}
              >
                <span className="text-xl flex-shrink-0">{item.icon}</span>
                {!isCollapsed && (
                  <span className="font-medium transition-opacity duration-300">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className={`absolute bottom-0 left-0 right-0 border-t border-gray-200 transition-all duration-300 ${
          isCollapsed ? 'p-2' : 'p-4'
        }`}>
          <Link
            href="/api/admin/logout"
            className={`
              flex items-center gap-3 py-3 rounded-lg text-[#6B7280] hover:bg-red-50 hover:text-red-600 transition-all duration-300
              ${isCollapsed ? 'px-3 justify-center' : 'px-4'}
            `}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <span className="text-xl flex-shrink-0"></span>
            {!isCollapsed && (
              <span className="font-medium transition-opacity duration-300">Logout</span>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main 
        className={`
          transition-all duration-300
          ${isMobileMenuOpen ? 'ml-0' : 'ml-0 lg:ml-64'}
          ${!isMobileMenuOpen && !isCollapsed ? 'lg:ml-64' : ''}
          ${!isMobileMenuOpen && isCollapsed ? 'lg:ml-20' : ''}
          pt-16 lg:pt-0
          p-4 lg:p-8
        `}
      >
        {children}
      </main>
    </div>
  );
}