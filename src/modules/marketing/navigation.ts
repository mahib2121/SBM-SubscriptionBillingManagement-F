export const PUBLIC_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Benefits", href: "/benefits" },
  { label: "Pricing", href: "/pricing" },
] as const;

export type PublicNavLink = (typeof PUBLIC_NAV_LINKS)[number];

export function isPublicNavLinkActive(
  pathname: string | null,
  href: string,
): boolean {
  if (!pathname) return false;

  const normalizedPathname =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const normalizedHref = href.length > 1 ? href.replace(/\/+$/, "") : href;

  if (normalizedHref === "/") {
    return normalizedPathname === "/";
  }

  return (
    normalizedPathname === normalizedHref ||
    normalizedPathname.startsWith(`${normalizedHref}/`)
  );
}
