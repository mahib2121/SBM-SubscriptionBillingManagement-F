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
    a: "Set your VAT rate once and it is added to every invoice.",
  },
  {
    q: "Do customers need an account?",
    a: "No. The link opens their invoice directly.",
  },
];

export function Questions() {
  return (
    <section id="questions" className="scroll-mt-16 bg-muted/40">
      <Reveal className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <h2 data-reveal className="text-3xl font-semibold tracking-tight sm:text-4xl lg:col-span-4">
          Questions
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
          {QUESTIONS.map((item) => (
            <div data-reveal key={item.q}>
              <dt className="text-base font-semibold">{item.q}</dt>
              <dd className="mt-2 text-base text-pretty text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
