import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { InvoicePaper, MrrStrip } from "@/features/marketing/components/product-pictures";

/**
 * Login, register and onboarding. From 1024px: the form on the left, one product picture on the
 * right (UI_REDESIGN.md 4). One column on smaller screens.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-muted/40 lg:grid-cols-2">
      <div className="flex flex-col px-4 py-4 sm:px-8">
        <header className="flex h-10 items-center justify-between">
          <Brand href="/" />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
      <aside aria-hidden className="hidden border-l bg-background lg:flex lg:items-center lg:justify-center lg:px-12 xl:px-20">
        <div className="w-full max-w-md">
          <InvoicePaper status="PAID" footer={<MrrStrip />} />
          <p className="mt-6 text-base text-muted-foreground">
            Plans, invoices, card payments and the revenue behind them.
          </p>
        </div>
      </aside>
    </div>
  );
}
