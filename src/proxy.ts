import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 Proxy — authentication UX guard only.
 *
 * The Express API remains the authorization and security boundary. This proxy
 * only inspects the presence of the backend's httpOnly session cookies to
 * smooth out navigation. It never decodes, logs or stores tokens, and cookie
 * presence is not treated as proof of a valid session: AuthProvider and the
 * API refresh flow still verify the session before rendering protected data.
 */
const SESSION_COOKIES = ["refreshToken", "accessToken"] as const;

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/analytics",
  "/customers",
  "/invoices",
  "/payments",
  "/plans",
  "/settings",
  "/subscriptions",
  "/team",
  "/activity",
] as const;

const AUTH_ROUTES = new Set(["/login", "/signup"]);

function hasSessionCookie(request: NextRequest): boolean {
  return SESSION_COOKIES.some((name) => Boolean(request.cookies.get(name)?.value));
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = hasSessionCookie(request);

  // Signed-in-looking users should not sit on login/signup pages. If the cookie
  // turns out to be stale, DashboardGuard clears it and returns the user here.
  if (AUTH_ROUTES.has(pathname)) {
    if (hasSession) {
      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = "/dashboard";
      dashboardUrl.search = "";
      return NextResponse.redirect(dashboardUrl);
    }
    return NextResponse.next();
  }

  if (isProtectedPath(pathname) && !hasSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/analytics/:path*",
    "/customers/:path*",
    "/invoices/:path*",
    "/payments/:path*",
    "/plans/:path*",
    "/settings/:path*",
    "/subscriptions/:path*",
    "/team/:path*",
    "/activity/:path*",
    "/login",
    "/signup",
  ],
};
