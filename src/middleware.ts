import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default function middleware(req: NextRequest) {
  const isOnAdmin = req.nextUrl.pathname.startsWith("/admin");
  const isOnAuth = req.nextUrl.pathname.startsWith("/signin") || req.nextUrl.pathname.startsWith("/signup");
  const isOnProtected = req.nextUrl.pathname.startsWith("/orders") || req.nextUrl.pathname.startsWith("/checkout");

  // Check if auth cookie exists (Better Auth session cookie)
  // Better Auth sets cookies with prefix "better-auth"
  const allCookies = req.cookies.getAll();
  const isLoggedIn = allCookies.some((c) => c.name.startsWith("better-auth"));

  // Redirect unauthenticated users from protected routes
  if ((isOnProtected || isOnAdmin) && !isLoggedIn) {
    const signInUrl = new URL("/signin", req.nextUrl.origin);
    signInUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Redirect authenticated users from auth pages
  if (isOnAuth && isLoggedIn) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/orders/:path*",
    "/checkout/:path*",
    "/signin",
    "/signup",
  ],
};