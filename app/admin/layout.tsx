'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Target, ShieldCheck, Users, FileText, 
  ClipboardList, CreditCard, BarChart3, LogOut, ChevronLeft, ChevronRight, Menu, X,
  Sun, Moon, Settings
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // ✅ 1. Set default to true (collapsed)
  const [isCollapsed, setIsCollapsed] = useState(true); 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false); 
  const pathname = usePathname();

  useEffect(() => {
    const saved = localStorage.getItem('adminDarkMode');
    if (saved !== null) {
      setIsDarkMode(JSON.parse(saved));
    } else {
      setIsDarkMode(true); // Default to dark mode
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem('adminDarkMode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // Add to your navItems array:
const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/matching', label: 'Job Matching', icon: Target },
  { href: '/admin/talent', label: 'Verification', icon: ShieldCheck },
  { href: '/admin/signups', label: 'Signups', icon: Users },
  { href: '/admin/contracts', label: 'Contracts', icon: FileText },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings }, // ✅ Added
];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1121] transition-colors duration-300">
      
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-[#111827] backdrop-blur-md border-b border-gray-200 dark:border-gray-800 z-50 flex items-center justify-between px-4 transition-colors duration-300">
        <Link href="/admin" className="flex items-center">
          <Image
            src={isDarkMode ? '/TaapHire-Logo-Dark-BG.png' : '/TaapHire-Logo-Light-BG.png'}
            alt="TaapHire Admin"
            width={160}
            height={60}
            priority
            className="w-32 h-auto object-contain"
          />
        </Link>   
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-[#F97316]" /> : <Moon className="w-5 h-5 text-[#6B7280] dark:text-gray-400" />}
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6 text-[#374151] dark:text-gray-300" /> : <Menu className="w-6 h-6 text-[#374151] dark:text-gray-300" />}
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full bg-white dark:bg-[#111827] border-r border-gray-200 dark:border-gray-800 z-50 
        transition-all duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
        w-64
      `}>
        <div className={`hidden lg:flex items-center border-b border-gray-100 dark:border-gray-800 transition-all duration-300 ${isCollapsed ? 'px-4 h-20 justify-center' : 'p-6 h-20'}`}>
          <Link
            href="/admin"
            className={`flex items-center ${isCollapsed ? 'justify-center' : ''}`}
            title="TaapHire Admin"
          >
            <Image
              src={isDarkMode ? '/TaapHire-Logo-Dark-BG.png' : '/TaapHire-Logo-Light-BG.png'}
              alt="TaapHire Admin"
              width={180}
              height={60}
              priority
              className={`h-auto object-contain transition-all duration-300 ${
                isCollapsed ? 'w-10' : 'w-36'
              }`}
            />
          </Link>
        </div>

        {/* ✅ Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-full items-center justify-center shadow-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-all z-50 group"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4 text-[#6B7280] dark:text-gray-400 group-hover:text-[#0D9488]" /> : <ChevronLeft className="w-4 h-4 text-[#6B7280] dark:text-gray-400 group-hover:text-[#0D9488]" />}
        </button>

        {/* ✅ 2. Navigation with Vertical Scroll */}
        <nav 
          className="p-3 space-y-1 overflow-y-auto custom-scrollbar" 
          style={{ maxHeight: 'calc(100vh - 180px)' }}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 py-2.5 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-[#0D9488]/10 text-[#0D9488] font-semibold' 
                    : 'text-[#64748B] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-[#111827] dark:hover:text-white'
                  }
                  ${isCollapsed ? 'px-3 justify-center' : 'px-3'}
                `}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-[#0D9488]' : 'text-[#94A3B8] dark:text-gray-500 group-hover:text-[#111827] dark:group-hover:text-white'}`} />
                {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className={`absolute bottom-0 left-0 right-0 border-t border-gray-100 dark:border-gray-800 transition-all duration-300 ${isCollapsed ? 'p-3 space-y-2' : 'p-4 space-y-3'}`}>
          
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`
              flex items-center gap-3 py-2.5 rounded-lg text-[#64748B] dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 w-full text-left
              ${isCollapsed ? 'px-3 justify-center' : 'px-3'}
            `}
            title={isCollapsed ? (isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode') : undefined}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 flex-shrink-0 text-[#F97316]" />
            ) : (
              <Moon className="w-5 h-5 flex-shrink-0 text-[#6B7280] dark:text-gray-400" />
            )}
            {!isCollapsed && (
              <span className="font-medium text-sm">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            )}
          </button>

          <Link
            href="/api/admin/logout"
            className={`
              flex items-center gap-3 py-2.5 rounded-lg text-[#64748B] dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200 w-full
              ${isCollapsed ? 'px-3 justify-center' : 'px-3'}
            `}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="font-medium text-sm">Logout</span>}
          </Link>
        </div>
      </aside>

      <main className={`transition-all duration-300 pt-16 lg:pt-0 min-h-screen ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}