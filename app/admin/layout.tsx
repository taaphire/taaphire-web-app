'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/waitlist', label: 'Waitlist', icon: '📋' },
    { href: '/admin/analytics', label: 'Analytics', icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-40 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className={`p-6 border-b border-gray-200 transition-all duration-300 ${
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

        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 transition-colors z-50"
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

        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 py-3 rounded-lg text-[#374151] hover:bg-[#F3F4F6] hover:text-[#0D9488] transition-all duration-300 ${
                isCollapsed ? 'px-3 justify-center' : 'px-4'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <span className="text-xl flex-shrink-0">{item.icon}</span>
              {!isCollapsed && (
                <span className="font-medium transition-opacity duration-300">{item.label}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className={`absolute bottom-0 left-0 right-0 border-t border-gray-200 transition-all duration-300 ${
          isCollapsed ? 'p-2' : 'p-4'
        }`}>
          <Link
            href="/api/admin/logout"
            className={`flex items-center gap-3 py-3 rounded-lg text-[#6B7280] hover:bg-red-50 hover:text-red-600 transition-all duration-300 ${
              isCollapsed ? 'px-3 justify-center' : 'px-4'
            }`}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <span className="text-xl flex-shrink-0">🚪</span>
            {!isCollapsed && (
              <span className="font-medium transition-opacity duration-300">Logout</span>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main 
        className={`p-8 transition-all duration-300 ${
          isCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {children}
      </main>
    </div>
  );
}