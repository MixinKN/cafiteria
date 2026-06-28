import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicPaths = ['/login', '/'];
const customerPaths = ['/menu', '/cart', '/orders', '/profile'];
const operatorPaths = ['/operator'];
const adminPaths = ['/admin'];

export function middleware(request: NextRequest) {
    const token = request.cookies.get('accessToken')?.value;
    const role = request.cookies.get('userRole')?.value;
    const { pathname } = request.nextUrl;

    // Allow public paths
    if (publicPaths.some((path) => pathname.startsWith(path) || pathname === path)) {
        if (token && pathname === '/login') {
            return NextResponse.redirect(new URL('/menu', request.url));
        }
        return NextResponse.next();
    }

    // Require authentication
    if (!token) {
        const url = new URL('/login', request.url);
        url.searchParams.set('redirect', pathname);
        return NextResponse.redirect(url);
    }

    // Role-based access control
    if (adminPaths.some((path) => pathname.startsWith(path))) {
        if (role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/menu', request.url));
        }
    }

    if (operatorPaths.some((path) => pathname.startsWith(path))) {
        if (role !== 'OPERATOR' && role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/menu', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
