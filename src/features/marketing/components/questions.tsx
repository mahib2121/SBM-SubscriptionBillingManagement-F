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
    q: "How do customers pay?",
    a: "By card, on a secure Stripe page they open from the invoice link.",
  },
  {
    q: "Which currencies?",
    a: "Each business sets its own currency, such as BDT or USD.",
  },
  {
    q: "Is VAT included?",
    a: "Set your VAT rate once and it is added to each invoice.",
  },
  {
    q: "Do customers need an account?",
    a: "No. The link opens their invoice directly.",
  },
];

export function Questions() {
  return (
    <section id="questions" className="scroll-mt-16">
      <Reveal className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16 lg:py-28">
        <h2
          data-reveal
          className="text-3xl font-medium tracking-tight sm:text-4xl"
        >
          Questions
        </h2>
        <Accordion data-reveal type="single" collapsible className="border-t">
          {QUESTIONS.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="py-5 text-base hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
