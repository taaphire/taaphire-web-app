'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Target, ShieldCheck, Users, FileText,
  CreditCard, BarChart3, LogOut, ChevronLeft, ChevronRight, Menu, X,
  Sun, Moon, Settings
} from 'lucide-react';
import { ThemeSwitch, cn, focusRing } from '@/components/ds';
import { useTheme } from '@/components/shared/theme-provider';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const logoSrc = isDark ? '/TaapHire-Logo-Dark-BG.png' : '/TaapHire-Logo-Light-BG.png';

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/matching', label: 'Job Matching', icon: Target },
    { href: '/admin/talent', label: 'Verification', icon: ShieldCheck },
    { href: '/admin/signups', label: 'Signups', icon: Users },
    { href: '/admin/contracts', label: 'Contracts', icon: FileText },
    { href: '/admin/payments', label: 'Payments', icon: CreditCard },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-page text-ink transition-colors duration-300">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b border-line z-50 flex items-center justify-between px-4 transition-colors duration-200">
        <Link href="/admin" className="flex items-center">
          <Image
            src={logoSrc}
            alt="TaapHire Admin"
            width={160}
            height={60}
            priority
            className="w-32 h-auto object-contain"
          />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className={cn('inline-flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface-subtle text-ink-muted hover:text-ink transition-colors', focusRing)}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn('inline-flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface-subtle text-ink-muted hover:text-ink transition-colors', focusRing)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-scrim z-40 animate-[overlay-in_200ms_ease-out]" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full bg-surface border-r border-line z-50
        transition-all duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
        w-64
      `}>
        <div className={`hidden lg:flex items-center border-b border-line transition-all duration-300 ${isCollapsed ? 'px-4 h-20 justify-center' : 'p-6 h-20'}`}>
          <Link
            href="/admin"
            className={`flex items-center ${isCollapsed ? 'justify-center' : ''}`}
            title="TaapHire Admin"
          >
            <Image
              src={logoSrc}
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

        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn('hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-surface border border-line-strong rounded-full items-center justify-center shadow-sm hover:bg-surface-subtle transition-all z-50 group', focusRing)}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-brand-ink" /> : <ChevronLeft className="w-4 h-4 text-ink-subtle group-hover:text-brand-ink" />}
        </button>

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
                className={cn(
                  'flex min-h-[44px] items-center gap-3 py-2.5 rounded-control transition-all duration-200 group',
                  focusRing,
                  isActive
                    ? 'bg-brand-soft text-brand-ink font-semibold'
                    : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
                  isCollapsed ? 'px-3 lg:justify-center' : 'px-3'
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive ? 'text-brand-ink' : 'text-ink-subtle group-hover:text-ink')} />
                <span className={cn('font-medium text-sm', isCollapsed && 'lg:hidden')}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className={`absolute bottom-0 left-0 right-0 bg-surface border-t border-line transition-all duration-300 ${isCollapsed ? 'p-3 space-y-2' : 'p-4 space-y-3'}`}>
          {/* Theme */}
          <div className={cn('flex items-center', isCollapsed ? 'lg:justify-center px-3 lg:px-0' : 'px-1')}>
            <div className={cn(isCollapsed ? 'block lg:hidden' : 'block')}>
              <ThemeSwitch />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className={cn(
                'h-10 w-10 items-center justify-center rounded-control text-ink-muted hover:bg-surface-subtle hover:text-ink transition-all duration-200',
                isCollapsed ? 'lg:inline-flex hidden' : 'hidden'
              )}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <Link
            href="/api/admin/logout"
            className={cn(
              'flex min-h-[44px] items-center gap-3 py-2.5 rounded-control text-ink-muted hover:bg-danger-soft hover:text-danger-ink transition-all duration-200 w-full',
              focusRing,
              isCollapsed ? 'px-3 lg:justify-center' : 'px-3'
            )}
            title={isCollapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className={cn('font-medium text-sm', isCollapsed && 'lg:hidden')}>Logout</span>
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
