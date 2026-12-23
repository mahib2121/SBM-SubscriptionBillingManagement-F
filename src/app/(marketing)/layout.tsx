import { PublicFooter } from "@/modules/marketing/components/public-footer";
import { PublicNavbar } from "@/modules/marketing/components/public-navbar";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
