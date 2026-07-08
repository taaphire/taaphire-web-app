import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/waitlist', label: 'Waitlist', icon: '📋' },
    { href: '/admin/analytics', label: 'Analytics', icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40">
        <div className="p-6 border-b border-gray-200">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0D9488] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <div>
              <div className="font-bold text-[#111827]">TaapHire</div>
              <div className="text-xs text-[#6B7280]">Admin Panel</div>
            </div>
          </Link>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#374151] hover:bg-[#F3F4F6] hover:text-[#0D9488] transition-colors"
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <Link
            href="/api/admin/logout"  // <-- Make sure this is /api/admin/logout
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#6B7280] hover:bg-red-50 hover:text-red-600 transition-colors"
        >
            <span className="text-xl">🚪</span>
            <span className="font-medium">Logout</span>
        </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {children}
      </main>
    </div>
  );
}