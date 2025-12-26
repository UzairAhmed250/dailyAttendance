import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { updateSession, decrypt } from '@/lib/auth';

export async function middleware(request: NextRequest) {
    // Update session expiration if it exists
    const response = await updateSession(request);
    const sessionCookie = request.cookies.get('session')?.value;
    let session = null;
    if (sessionCookie) {
        try {
            session = await decrypt(sessionCookie);
        } catch (e) {
            // Invalid session
        }
    }

    const { pathname } = request.nextUrl;

    // Protect /dashboard
    if (pathname.startsWith('/dashboard')) {
        if (!session) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // Redirect /login if already authenticated
    if (pathname.startsWith('/login') && session) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Protect /admin
    if (pathname.startsWith('/admin')) {
        if (!session) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
        if (session.user.role !== 'admin') {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
    }

    return response || NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
