import Link from "next/link";

import { Brand } from "@/components/layout/brand";

import { NAV_LINKS } from "../sample-data";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center">
        <Brand href="/" />
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground md:ml-8"
        >
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="transition-colors duration-150 hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
          <Link
            href="/login"
            className="transition-colors duration-150 hover:text-foreground"
          >
            Log in
          </Link>
        </nav>
        <p className="text-sm text-muted-foreground md:ml-auto">
          © {new Date().getFullYear()} Ledgerly
        </p>
      </div>
    </footer>
  );
}
