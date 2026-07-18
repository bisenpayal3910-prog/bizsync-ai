import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from './lib/auth';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('session-token')?.value;
  const { pathname } = request.nextUrl;

  const isProtectedPath = 
    pathname.startsWith('/dashboard') || 
    pathname.startsWith('/appointments') || 
    pathname.startsWith('/reviews') || 
    pathname.startsWith('/campaigns');

  const isAuthPath = pathname === '/login' || pathname === '/';

  if (isProtectedPath) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    const user = await verifyJWT(token);
    if (!user) {
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('session-token');
      return response;
    }

    // Role protection for campaigns - STAFF cannot view campaigns page
    if (pathname.startsWith('/campaigns') && user.role === 'STAFF') {
      return NextResponse.redirect(new URL('/dashboard?error=Access%20Denied:%20Staff%20cannot%20access%20campaigns', request.url));
    }
  }

  if (isAuthPath && token) {
    const user = await verifyJWT(token);
    if (user) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Redirect root path to login by default if not logged in
  if (pathname === '/' && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/appointments/:path*', '/reviews/:path*', '/campaigns/:path*', '/login'],
};
