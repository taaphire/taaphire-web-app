import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ==========================================
  // PROTECT MAIN ADMIN ROUTES
  // ==========================================
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }

    const adminAuth = request.cookies.get('admin_auth');
    if (!adminAuth) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ==========================================
  // PROTECT EMPLOYER ROUTES (NEW)
  // ==========================================
  if (pathname.startsWith('/employer')) {
    // Allow public routes like login and signup
    if (pathname === '/employer/login' || pathname === '/employer/signup') {
      return NextResponse.next();
    }

    // Protect all other employer routes (dashboard, roles, contracts, etc.)
    const employerAuth = request.cookies.get('employer_auth');
    if (!employerAuth) {
      // Redirect to login (adjust '/auth/login' to '/employer/login' if that's your actual route)
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ==========================================
  // PROTECT BLOG ADMIN ROUTES
  // ==========================================
  if (pathname.startsWith('/blog-admin')) {
    if (pathname === '/blog-admin/login') {
      return NextResponse.next();
    }

    const blogAdminAuth = request.cookies.get('blog_admin_auth');
    if (!blogAdminAuth || blogAdminAuth.value !== process.env.BLOG_ADMIN_PASSWORD) {
      const loginUrl = new URL('/blog-admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/employer/:path*', '/blog-admin/:path*'], // ✅ Added /employer/:path*
};