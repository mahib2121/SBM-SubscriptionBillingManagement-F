"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Reveal } from "./reveal";

const QUESTIONS = [
  {
    id: "pay",
    q: "How do customers pay?",
    a: "By card, on a secure Stripe page they open directly from the invoice payment link. Once paid, the invoice is marked paid automatically.",
  },
  {
    id: "currencies",
    q: "Which currencies are supported?",
    a: "Each business sets its own default 3-letter currency code, such as BDT or USD, and plans can define their own currency as well.",
  },
  {
    id: "vat",
    q: "Is VAT included on invoices?",
    a: "Set your VAT rate once in your business settings and Ledgerly automatically calculates and adds it as a line item on every invoice.",
  },
  {
    id: "account",
    q: "Do customers need a Ledgerly account?",
    a: "No. The unique payment link opens their invoice directly so they can review the breakdown and pay by card without signing up.",
  },
  {
    id: "pricing",
    q: "Is there any feature difference between plans?",
    a: "No. Every plan — Monthly (BDT 500), 6 months (BDT 2,500), and Yearly (BDT 5,500) — includes the full product. You only choose how often you pay.",
  },
  {
    id: "multi-business",
    q: "Can I manage multiple businesses under one login?",
    a: "Yes. Switch between businesses anytime from the top bar. Each business keeps its own currency, timezone, VAT rate, customers, and invoices completely isolated.",
  },
] as const;

export function Questions() {
  return (
    <section id="questions" className="scroll-mt-16">
      <Reveal className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-24">
        <div data-reveal className="lg:col-span-4">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Questions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Quick answers about billing, invoices, currencies, and plans. Need more help? Use Ask Ledgerly AI in the top bar.
          </p>
        </div>

        <div data-reveal className="lg:col-span-8">
          <Accordion
            type="single"
            collapsible
            defaultValue="pay"
            className="grid gap-2.5"
          >
            {QUESTIONS.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="rounded-xl border border-border/80 bg-card px-5 shadow-[0_1px_2px_rgba(18,20,19,0.03)] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-border data-[state=open]:border-primary/40 data-[state=open]:shadow-[0_4px_18px_-8px_rgba(35,54,201,0.18)] last:border-b"
              >
                <AccordionTrigger className="py-4 text-[15px] font-medium tracking-tight text-foreground sm:text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-4 pr-10 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-[15px]">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Reveal>
    </section>
  );
}
