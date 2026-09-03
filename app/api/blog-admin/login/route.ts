import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    
    // Check against the environment variable
    if (password === process.env.BLOG_ADMIN_PASSWORD) {
      const response = NextResponse.json({ success: true });
      
      // Set the auth cookie (valid for 7 days)
      response.cookies.set('blog_admin_auth', password, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });
      
      return response;
    }
    
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  } catch (error) {
    console.error('Blog admin login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}