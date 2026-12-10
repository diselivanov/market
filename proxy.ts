import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { TOKEN_COOKIE, verifyToken } from '@/app/lib/auth/jwt';

const guestRoutes = ['/login', '/register'];
const authRoutes = ['/profile', '/products/new', '/cart'];
const adminRoutePattern = /^\/products\/[^/]+\/edit$/;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const payload = token ? await verifyToken(token) : null;

  if (guestRoutes.some((route) => pathname.startsWith(route)) && payload) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  const needsAuth =
    authRoutes.some((route) => pathname.startsWith(route)) ||
    adminRoutePattern.test(pathname);

  if (needsAuth && !payload) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/profile',
    '/products/new',
    '/products/:id/edit',
    '/cart',
  ],
};
