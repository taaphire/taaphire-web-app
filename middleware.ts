import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ==========================================
  // PROTECT MAIN ADMIN ROUTES
  // ==========================================
  if (pathname.startsWith('/admin')) {
    // Allow access to login page
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }

    // Check for admin auth cookie (Now stores Admin Database ID, not the password)
    const adminAuth = request.cookies.get('admin_auth');
    
    if (!adminAuth) {
      // Redirect to login with return URL
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ==========================================
  // PROTECT BLOG ADMIN ROUTES
  // ==========================================
  if (pathname.startsWith('/blog-admin')) {
    // Allow access to login page
    if (pathname === '/blog-admin/login') {
      return NextResponse.next();
    }

    // Check for blog admin auth cookie (Assuming this still uses .env)
    const blogAdminAuth = request.cookies.get('blog_admin_auth');
    
    if (!blogAdminAuth || blogAdminAuth.value !== process.env.BLOG_ADMIN_PASSWORD) {
      // Redirect to login with return URL
      const loginUrl = new URL('/blog-admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/blog-admin/:path*'],
};