import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Get the base URL dynamically (works on localhost and production)
  const origin = new URL(request.url).origin;
  
  // Create a redirect response to the login page
  const response = NextResponse.redirect(new URL('/admin/login', origin));
  
  // Delete the admin auth cookie to log the user out
  response.cookies.delete('admin_auth');
  
  return response;
}