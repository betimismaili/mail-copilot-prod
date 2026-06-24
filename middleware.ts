import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "mail-copilot-session";

// Routes that require authentication
const protectedRoutes = ["/dashboard", "/categories", "/drafts"];

// Routes that should redirect to dashboard if already authenticated
const authRoutes = ["/"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);

  // Check if user has a valid session
  let hasValidSession = false;
  if (sessionCookie) {
    try {
      const secret = new TextEncoder().encode(
        process.env.NEXTAUTH_SECRET || ""
      );
      await jwtVerify(sessionCookie.value, secret);
      hasValidSession = true;
    } catch (error) {
      // Invalid or expired token
      hasValidSession = false;
    }
  }

  // Redirect to home if trying to access protected routes without auth
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!hasValidSession) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Redirect to dashboard if authenticated user tries to access auth routes
  if (authRoutes.includes(pathname) && hasValidSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
