import { BrandMark } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

/** Public pages (pay page, Stripe return pages, invitation accept). No login, no sidebar. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4">
          <BrandMark />
          <span className="font-semibold tracking-tight">Ledgerly</span>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-12">{children}</main>
      <footer className="py-6 text-center text-xs text-muted-foreground">Payments processed securely by Stripe.</footer>
    </div>
  );
}
