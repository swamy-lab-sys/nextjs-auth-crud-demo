import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/utils/jwt";

// Paths that don't require authentication
const publicPaths = ["/login", "/register"];

// Paths that require authentication
const protectedPaths = ["/dashboard", "/employees"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes, static files, and Next.js internals
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  // Get token from cookies
  const token = request.cookies.get("token")?.value;

  // Verify token
  const user = token ? verifyToken(token) : null;

  // Check if the path is public
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // Check if the path is protected
  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Redirect authenticated users away from login/register
  if (isPublicPath && user) {
    console.log(`[Proxy] Authenticated user accessing ${pathname}, redirecting to /dashboard`);
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Redirect unauthenticated users to login
  if (isProtectedPath && !user) {
    console.log(`[Proxy] Unauthenticated user accessing ${pathname}, redirecting to /login`);
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect root to appropriate page
  if (pathname === "/") {
    if (user) {
      console.log("[Proxy] Authenticated user at root, redirecting to /dashboard");
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    console.log("[Proxy] Unauthenticated user at root, redirecting to /login");
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
