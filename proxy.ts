import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ==========================================
  // PROTECT TALENT ROUTES
  // ==========================================
  if (pathname.startsWith('/talent')) {
    // ✅ Allow public routes like signup
    if (pathname === '/talent/signup') {
      return NextResponse.next();
    }

    const talentAuth = request.cookies.get('talent_auth');
    if (!talentAuth) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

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
  // PROTECT EMPLOYER ROUTES
  // ==========================================
  if (pathname.startsWith('/employer')) {
    // ✅ Allow public routes like login and all signup steps
    if (
      pathname === '/employer/login' ||
      pathname === '/employer/signup' ||
      pathname.startsWith('/employer/signup/')
    ) {
      return NextResponse.next();
    }

    const employerAuth = request.cookies.get('employer_auth');
    if (!employerAuth) {
      const loginUrl = new URL('/employer/login', request.url);
      loginUrl.searchParams.set('redirect', `${pathname}${request.nextUrl.search}`);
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
  matcher: ['/admin/:path*', '/employer/:path*', '/blog-admin/:path*', '/talent/:path*'],
};