import type { Metadata } from "next";
import { Familjen_Grotesk, IBM_Plex_Sans, Kalam } from "next/font/google";

import { LedgerlyHomepage } from "@/features/marketing/components/ledgerly-homepage";

const familjenGrotesk = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-familjen-grotesk",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
});

const kalam = Kalam({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-kalam",
});

const description =
  "Ledgerly runs your subscription billing: plans, invoices, card payments and the revenue behind them.";

export const metadata: Metadata = {
  title: { absolute: "Ledgerly · Subscription billing for small businesses" },
  description,
  openGraph: { title: "Ledgerly", description, type: "website" },
};

export default function HomePage() {
  return (
    <LedgerlyHomepage
      displayFontClass={familjenGrotesk.variable}
      bodyFontClass={ibmPlexSans.variable}
      handFontClass={kalam.variable}
    />
  );
}
