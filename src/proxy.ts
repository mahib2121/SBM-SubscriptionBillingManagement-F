import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route protection (plan 3.4).
 * The auth cookies are first-party because every API call goes through the /api/v1 rewrite,
 * so we can see them here. The API is still the real check; this only avoids a flash of the
 * dashboard for logged-out users.
 */
const PUBLIC_PREFIXES = ["/login", "/register", "/pay", "/payment", "/invitations"];

function hasSessionCookie(request: NextRequest) {
  return request.cookies.has("accessToken") || request.cookies.has("refreshToken");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // The marketing home page is public for everyone, logged in or not.
  if (pathname === "/") return NextResponse.next();

  if (PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  if (!hasSessionCookie(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Everything except API calls, Next internals, static files and public routes.
    "/((?!api|_next/static|_next/image|favicon.ico|opengraph-image|robots\\.txt|sitemap\\.xml|pay(?:/|$)|payment(?:/|$)|invitations(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
