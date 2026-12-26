import { Brand } from "@/components/layout/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="mb-6">
        <Brand href="/login" />
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
