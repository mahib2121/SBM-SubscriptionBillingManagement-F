"use client";

import Link from "next/link";
import { useState } from "react";

const BIZ_STRIP = [
  "Coaching centres",
  "Gyms",
  "Internet providers",
  "POS vendors",
  "Software firms",
  "Water delivery",
  "Tiffin services",
  "Security services",
  "Lift maintenance",
  "Music schools",
] as const;

const STEPS = [
  {
    date: "Day 1",
    title: "Start a trial",
    text: "Pro Monthly at BDT 2,500, with 14 days free.",
    status: "On trial",
    owes: "BDT 0.00",
    next: "The trial ends on day 14.",
  },
  {
    date: "Day 14",
    title: "Trial turns active",
    text: "The subscription starts by itself.",
    status: "Active",
    owes: "BDT 0.00",
    next: "The first invoice is created.",
  },
  {
    date: "1 Dec 2026",
    title: "Invoice goes out",
    text: "Numbered, with VAT, due 8 December.",
    status: "Invoiced",
    owes: "BDT 2,875.00",
    next: "Karim opens the link and pays by card.",
  },
  {
    date: "4 Dec 2026",
    title: "Paid by card",
    text: "December is marked paid in the register.",
    status: "Paid",
    owes: "BDT 0.00",
    next: "The January invoice is already scheduled.",
  },
] as const;

const ASKS = [
  {
    q: "Who owes me more than BDT 3,000?",
    a: "One customer. Meghna Clinic is overdue since 8 December.",
    rows: [{ l: "Meghna Clinic, LDG-2026-0040", v: "BDT 4,025.00" }],
  },
  {
    q: "Who paused this year?",
    a: "Padma Coaching paused for most of November and is active again.",
    rows: [
      { l: "Paused", v: "1 Nov" },
      { l: "Resumed", v: "26 Nov" },
      { l: "December invoice paid", v: "4 Dec" },
    ],
  },
  {
    q: "What is still unpaid for December?",
    a: "Two invoices, BDT 5,405.00 in total.",
    rows: [
      { l: "Meghna Clinic, overdue", v: "BDT 4,025.00" },
      { l: "Sundarban Foods, open", v: "BDT 1,380.00" },
    ],
  },
] as const;

const TRADES = [
  {
    name: "Coaching centres",
    head: "Fees by batch, paused over exam breaks",
    text: "Put each batch on its own plan. When a student takes a month off, pause them and the invoice stops too.",
    plans: [
      { n: "HSC Physics batch", v: "BDT 2,000 / month" },
      { n: "English, weekend", v: "BDT 1,500 / month" },
      { n: "Full science package", v: "BDT 5,000 / month" },
    ],
  },
  {
    name: "Gyms",
    head: "Memberships that renew on time",
    text: "Offer a free trial, bill monthly or every six months, and see who is about to lapse.",
    plans: [
      { n: "Standard", v: "BDT 1,800 / month" },
      { n: "With trainer", v: "BDT 4,500 / month" },
      { n: "Six months", v: "BDT 9,000 / 6 months" },
    ],
  },
  {
    name: "Internet providers",
    head: "Hundreds of small bills, one register",
    text: "Same day every month, each with its own number and pay link. The overdue ones are in one column.",
    plans: [
      { n: "20 Mbps home", v: "BDT 800 / month" },
      { n: "50 Mbps home", v: "BDT 1,200 / month" },
      { n: "Office line", v: "BDT 3,500 / month" },
    ],
  },
  {
    name: "POS and software vendors",
    head: "Licences and support on one invoice cycle",
    text: "Bill the shops that use your system every month, with VAT on its own line for their accounts.",
    plans: [
      { n: "Basic Monthly", v: "BDT 1,200 / month" },
      { n: "Pro Monthly", v: "BDT 2,500 / month" },
      { n: "POS Monthly", v: "BDT 3,500 / month" },
    ],
  },
] as const;

const REVENUE_SERIES = [12.4, 14.9, 17.2, 18.8, 21.5, 23.9, 26.2, 28.4, 30.1, 33.6, 36, 38.9] as const;
const MONTH_LETTERS = "JFMAMJJASOND";

const FAQS = [
  {
    q: "How do customers pay?",
    a: "By card, on a secure Stripe page opened from the invoice link. The invoice is marked paid automatically.",
    open: true,
  },
  {
    q: "Which currencies are supported?",
    a: "Each business sets its own default 3-letter currency code, such as BDT or USD.",
    open: false,
  },
  {
    q: "Is VAT included on invoices?",
    a: "Yes. Ledgerly calculates it and shows it on its own line, above the total.",
    open: false,
  },
  {
    q: "Do customers need a Ledgerly account?",
    a: "No. They open the link on the invoice and pay.",
    open: false,
  },
  {
    q: "Is there any feature difference between plans?",
    a: "None. Every plan includes everything.",
    open: false,
  },
  {
    q: "Can I manage multiple businesses under one login?",
    a: "Yes. Switch between them from the same account.",
    open: false,
  },
] as const;

function formatAmount(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface LedgerlyHomepageProps {
  displayFontClass: string;
  bodyFontClass: string;
  handFontClass: string;
}

export function LedgerlyHomepage({
  displayFontClass,
  bodyFontClass,
  handFontClass,
}: LedgerlyHomepageProps) {
  const [paid, setPaid] = useState(false);
  const [step, setStep] = useState(2);
  const [paused, setPaused] = useState(false);
  const [priceInput, setPriceInput] = useState("3500");
  const [ask, setAsk] = useState(0);
  const [trade, setTrade] = useState(0);
  const [cust, setCust] = useState(60);
  const [mins, setMins] = useState(8);

  const curStep = STEPS[step];
  const curAsk = ASKS[ask];
  const curTrade = TRADES[trade];
  const price = Number(priceInput) || 0;
  const vat = formatAmount(price * 0.15);
  const vatTotal = `BDT ${formatAmount(price * 1.15)}`;
  const hours = Math.round((cust * mins) / 6) / 10;
  const perCustomer = formatAmount(500 / cust);

  return (
    <div
      className={`ldg-home ${bodyFontClass} bg-white text-[17px] leading-[1.5] text-[#11142a] tabular-nums transition-colors duration-200 dark:bg-[#0c0d0c] dark:text-[#f2f4f2]`}
      style={{ fontFamily: "var(--font-ibm-plex-sans), system-ui, sans-serif" }}
    >
      {/* 1 Hero (navbar lives in layout.tsx — kept unchanged) */}
      <header className="bg-[#2336c9] px-[clamp(16px,5vw,96px)] pt-4 pb-[52px] text-white">
        <div
          id="top"
          className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-end gap-x-16 gap-y-8 pt-10 pb-11"
        >
          <h1
            className={`${displayFontClass} m-0 text-[clamp(42px,5.4vw,76px)] leading-none font-bold tracking-[-0.035em] text-balance`}
            style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
          >
            Know who renews, who paid and who owes you.
          </h1>
          <div className="flex max-w-[460px] flex-col gap-6">
            <p className="m-0 text-[20px] leading-[1.45]">
              Ledgerly runs your subscription billing: plans, invoices, card payments and revenue, all in one register.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-[6px] bg-[#ffe14a] px-6 py-3.5 font-semibold text-[#11142a] transition-opacity hover:opacity-95"
              >
                Create account
              </Link>
              <a
                href="#how-it-works"
                className="rounded-[6px] border-[1.5px] border-white px-6 py-[13px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                See how it works
              </a>
            </div>
          </div>
        </div>

        <div className="relative mx-auto max-w-[1240px]">
          <div className="ldg-home-reg overflow-hidden rounded-[10px] bg-white text-[#11142a] shadow-[0_30px_60px_rgba(8,12,60,0.38)] transition-colors dark:bg-[#141724] dark:text-[#f2f4f2] dark:shadow-[0_30px_60px_rgba(0,0,0,0.55)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#11142a] px-6 py-5 dark:border-[#2e3554]">
              <div
                className={`${displayFontClass} text-[22px] font-bold`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                Customer register, Jul to Dec 2026
              </div>
              <button
                type="button"
                onClick={() => setPaid((prev) => !prev)}
                className="min-h-[44px] cursor-pointer rounded-[6px] border-0 bg-[#11142a] px-[18px] py-2.5 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#ffe14a] dark:text-[#11142a]"
              >
                {paid ? "Undo payment" : "Record Meghna\u2019s payment"}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-separate border-spacing-0 text-left text-[16px]">
                <thead>
                  <tr>
                    <th scope="col" className="w-[27%] border-b border-[#b9bfe8] px-6 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Customer
                    </th>
                    <th scope="col" className="w-[9%] border-b border-[#b9bfe8] px-2 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Jul
                    </th>
                    <th scope="col" className="w-[9%] border-b border-[#b9bfe8] px-2 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Aug
                    </th>
                    <th scope="col" className="w-[9%] border-b border-[#b9bfe8] px-2 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Sep
                    </th>
                    <th scope="col" className="w-[9%] border-b border-[#b9bfe8] px-2 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Oct
                    </th>
                    <th scope="col" className="w-[10%] border-b border-[#b9bfe8] px-2 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Nov
                    </th>
                    <th scope="col" className="w-[11%] border-b border-[#b9bfe8] px-2 py-3 font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Dec
                    </th>
                    <th scope="col" className="w-[16%] border-b border-[#b9bfe8] px-6 py-3 text-right font-medium text-[#4a4f6e] dark:border-[#2a3150] dark:text-[#a2aad0]">
                      Owes (BDT)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" className="border-b border-[#d5d9f3] px-6 py-[15px] font-semibold dark:border-[#232942]">
                      Karim Traders <span className="text-[14px] font-normal text-[#4a4f6e] dark:text-[#a2aad0]">Pro Monthly</span>
                    </th>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-6 py-[15px] text-right dark:border-[#232942]">0.00</td>
                  </tr>
                  <tr>
                    <th scope="row" className="border-b border-[#d5d9f3] bg-[#fff6bf] px-6 py-[15px] font-semibold dark:border-[#232942] dark:bg-[#2a2410]">
                      Meghna Clinic <span className="text-[14px] font-normal text-[#4a4f6e] dark:text-[#c8bd8a]">POS Monthly</span>
                    </th>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:bg-[#2a2410] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:bg-[#2a2410] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:bg-[#2a2410] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:bg-[#2a2410] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:bg-[#2a2410] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-2 py-[15px] dark:border-[#232942] dark:bg-[#2a2410]">
                      {paid ? (
                        <span className="font-semibold text-[#0b6b45] dark:text-[#4ade9e]">Paid</span>
                      ) : (
                        <span className="rounded-[4px] bg-[#ffd3cd] px-2.5 py-[3px] font-semibold text-[#a51b1a] dark:bg-[#4a1c1a] dark:text-[#ffb4ab]">
                          Overdue
                        </span>
                      )}
                    </td>
                    <td className="border-b border-[#d5d9f3] bg-[#fff6bf] px-6 py-[15px] text-right font-semibold dark:border-[#232942] dark:bg-[#2a2410]">
                      {paid ? "0.00" : "4,025.00"}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="border-b border-[#d5d9f3] px-6 py-[15px] font-semibold dark:border-[#232942]">
                      Sundarban Foods <span className="text-[14px] font-normal text-[#4a4f6e] dark:text-[#a2aad0]">Basic Monthly</span>
                    </th>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#6a6f8c] dark:border-[#232942] dark:text-[#7e85a8]">–</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#6a6f8c] dark:border-[#232942] dark:text-[#7e85a8]">–</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] text-[#0b6b45] dark:border-[#232942] dark:text-[#4ade9e]">Paid</td>
                    <td className="border-b border-[#d5d9f3] px-2 py-[15px] dark:border-[#232942]">
                      <span className="rounded-[4px] bg-[#ffecc2] px-2.5 py-[3px] font-semibold text-[#734600] dark:bg-[#3f2f10] dark:text-[#ffd88a]">
                        Open
                      </span>
                    </td>
                    <td className="border-b border-[#d5d9f3] px-6 py-[15px] text-right font-semibold dark:border-[#232942]">1,380.00</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-6 py-[15px] font-semibold">
                      Padma Coaching <span className="text-[14px] font-normal text-[#4a4f6e] dark:text-[#a2aad0]">Pro Monthly</span>
                    </th>
                    <td className="px-2 py-[15px] text-[#0b6b45] dark:text-[#4ade9e]">Paid</td>
                    <td className="px-2 py-[15px] text-[#0b6b45] dark:text-[#4ade9e]">Paid</td>
                    <td className="px-2 py-[15px] text-[#0b6b45] dark:text-[#4ade9e]">Paid</td>
                    <td className="px-2 py-[15px] text-[#0b6b45] dark:text-[#4ade9e]">Paid</td>
                    <td className="px-2 py-[15px] text-[#4a4f6e] dark:text-[#a2aad0]">Paused</td>
                    <td className="px-2 py-[15px] text-[#0b6b45] dark:text-[#4ade9e]">Paid</td>
                    <td className="px-6 py-[15px] text-right">0.00</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row" className="border-t-2 border-[#11142a] px-6 py-4 font-semibold dark:border-[#2e3554]">
                      Owed to you
                    </th>
                    <td className="border-t-2 border-[#11142a] dark:border-[#2e3554]" />
                    <td className="border-t-2 border-[#11142a] dark:border-[#2e3554]" />
                    <td className="border-t-2 border-[#11142a] dark:border-[#2e3554]" />
                    <td className="border-t-2 border-[#11142a] dark:border-[#2e3554]" />
                    <td className="border-t-2 border-[#11142a] dark:border-[#2e3554]" />
                    <td className="border-t-2 border-[#11142a] dark:border-[#2e3554]" />
                    <td className="border-t-2 border-[#11142a] px-6 py-4 text-right text-[20px] font-bold dark:border-[#2e3554]">
                      {paid ? "1,380.00" : "5,405.00"}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
          <p className="mt-3.5 mb-0 text-[14px] text-[#dfe3ff]">
            All customers and figures on this page are sample data.
          </p>
        </div>
      </header>

      {/* 2 Strip */}
      <section aria-label="Who Ledgerly is for" className="overflow-hidden bg-[#ffe14a] py-[22px]">
        <div
          className={`ldg-home-marq ${displayFontClass} flex w-max text-[24px] font-semibold whitespace-nowrap text-[#11142a]`}
          style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
        >
          {[...BIZ_STRIP, ...BIZ_STRIP].map((item, idx) => (
            <span key={`${item}-${idx}`} className="pr-14">
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* 3 Problem */}
      <section className="px-[clamp(16px,5vw,96px)] py-16">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-center gap-x-[72px] gap-y-14">
          <div className="flex flex-col gap-5">
            <h2
              className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em] text-balance`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              Still chasing payments from a notebook?
            </h2>
            <p className="m-0 max-w-[46ch] text-[19px]">
              One customer paid in cash, one asked to pause, one says he already sent it. The answer is in three places, and none of them agree.
            </p>
            <p className="m-0 max-w-[46ch] text-[19px]">
              Ledgerly keeps one row per customer. You read it left to right and you know.
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border-2 border-[#11142a] px-5 py-4 dark:border-[#3e466e] dark:bg-[#141724]">
              <strong className="font-semibold">Meghna Clinic</strong>
              <span>December</span>
              <span className="rounded-[4px] bg-[#ffdfdb] px-2.5 py-[3px] font-semibold text-[#a51b1a] dark:bg-[#4a1c1a] dark:text-[#ffb4ab]">
                Overdue
              </span>
              <strong className="font-semibold">BDT 4,025.00</strong>
            </div>
          </div>

          <div
            role="img"
            aria-label="A notebook page, a spreadsheet and a chat message that disagree about the same payment"
            className="relative h-[400px]"
          >
            <div
              className={`${handFontClass} absolute top-0 left-0 h-[330px] w-[66%] -rotate-3 overflow-hidden rounded-r-[10px] rounded-l-[4px] border-l-[26px] border-[#2336c9] px-[18px] py-[3px] text-[20px] leading-[36px] text-[#1c2b9c] shadow-[0_14px_30px_rgba(17,20,42,0.2)]`}
              style={{
                background: "repeating-linear-gradient(#fffdf0 0 35px, #aab4ee 35px 36px)",
                fontFamily: "var(--font-kalam), cursive",
              }}
            >
              <div className="font-bold">December</div>
              <div>Karim – paid ✓</div>
              <div className="line-through">Meghna – 3500 paid</div>
              <div>Meghna – 4025 ??</div>
              <div>Padma – paused? ask</div>
              <div>Sundarban – call Sunday</div>
            </div>

            <div className="absolute top-[128px] right-0 w-[50%] rotate-2 border border-[#8f95b8] bg-white text-[14px] shadow-[0_14px_30px_rgba(17,20,42,0.2)] dark:border-[#394166] dark:bg-[#181c2c] dark:text-[#f2f4f2]">
              <div className="bg-[#11142a] px-2.5 py-[7px] text-white dark:bg-[#2336c9]">dues_final_v3 (2).xlsx</div>
              <div className="grid grid-cols-2">
                <span className="border-r border-b border-[#ccd0e2] px-2.5 py-[7px] dark:border-[#2a3150]">Meghna</span>
                <span className="border-b border-[#ccd0e2] px-2.5 py-[7px] text-right dark:border-[#2a3150]">3,500</span>
                <span className="border-r border-b border-[#ccd0e2] px-2.5 py-[7px] dark:border-[#2a3150]">VAT</span>
                <span className="border-b border-[#ccd0e2] px-2.5 py-[7px] text-right text-[#a51b1a] dark:border-[#2a3150] dark:text-[#ff8a80]">#REF!</span>
                <span className="border-r border-[#ccd0e2] px-2.5 py-[7px] dark:border-[#2a3150]">Status</span>
                <span className="px-2.5 py-[7px] text-right">paid?</span>
              </div>
            </div>

            <div className="absolute bottom-0 left-[20%] max-w-[76%] rounded-[18px] rounded-bl-[4px] bg-[#11142a] px-5 py-3.5 text-[17px] text-white shadow-[0_14px_30px_rgba(17,20,42,0.25)] dark:border dark:border-[#394166] dark:bg-[#1f2540]">
              Bhai, I already sent it last week. Please check.
            </div>
          </div>
        </div>
      </section>

      {/* 4 How it works */}
      <section id="how-it-works" className="scroll-mt-16 bg-[#11142a] px-[clamp(16px,5vw,96px)] py-16 text-white">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-11">
          <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
            <h2
              className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              One subscription, from plan to paid.
            </h2>
            <p className="m-0 max-w-[60ch] text-[#d3d6ea]">
              Follow Karim Traders through the first weeks. Pick a step.
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-x-5">
            {STEPS.map((s, i) => {
              const active = i === step;
              return (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setStep(i)}
                  aria-pressed={active}
                  className="flex cursor-pointer flex-col gap-1.5 border-0 bg-transparent pt-[18px] pb-6 text-left text-white transition-opacity hover:opacity-95"
                  style={{ borderTop: `6px solid ${i <= step ? "#ffe14a" : "#4a4f77"}` }}
                >
                  <span className="text-[15px]" style={{ color: active ? "#ffe14a" : "#d3d6ea" }}>
                    {s.date}
                  </span>
                  <span
                    className={`${displayFontClass} text-[24px] leading-[1.15] font-semibold`}
                    style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
                  >
                    {s.title}
                  </span>
                  <span className="text-[16px] text-[#d3d6ea]">{s.text}</span>
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] items-center gap-x-8 gap-y-6 rounded-[10px] bg-white p-[clamp(20px,3vw,36px)] text-[#11142a] transition-colors dark:border dark:border-[#2e3554] dark:bg-[#181c2c] dark:text-[#f2f4f2]"
          >
            <div>
              <div className="text-[15px] text-[#4a4f6e] dark:text-[#a2aad0]">Karim Traders</div>
              <div
                className={`${displayFontClass} text-[30px] leading-[1.15] font-bold`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                Pro Monthly
              </div>
            </div>
            <div>
              <div className="text-[15px] text-[#4a4f6e] dark:text-[#a2aad0]">Status</div>
              <div
                className={`${displayFontClass} text-[30px] leading-[1.15] font-bold`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                {curStep.status}
              </div>
            </div>
            <div>
              <div className="text-[15px] text-[#4a4f6e] dark:text-[#a2aad0]">Owes</div>
              <div
                className={`${displayFontClass} text-[30px] leading-[1.15] font-bold`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                {curStep.owes}
              </div>
            </div>
            <div>
              <div className="text-[15px] text-[#4a4f6e] dark:text-[#a2aad0]">What happens next</div>
              <div className="text-[18px] font-medium">{curStep.next}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Features */}
      <section id="features" className="scroll-mt-16 bg-[#ececef] px-[clamp(16px,5vw,96px)] py-16 transition-colors dark:bg-[#12141c]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-11">
          <h2
            className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
            style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
          >
            Everything between the plan and the payment.
          </h2>

          <div className="flex flex-wrap gap-5">
            <article className="flex min-w-0 flex-[3_1_440px] flex-wrap items-center gap-7 rounded-[10px] bg-white p-[clamp(20px,2.6vw,32px)] transition-colors dark:border dark:border-[#2a3150] dark:bg-[#181c2c] dark:text-[#f2f4f2]">
              <div className="flex-[1_1_210px]">
                <h3
                  className={`${displayFontClass} mb-2 text-[28px] leading-[1.1] font-bold`}
                  style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
                >
                  Invoices that number themselves
                </h3>
                <p className="m-0 dark:text-[#c7cde8]">
                  Every invoice gets the next number, the VAT, a PDF and a link to pay by card.
                </p>
              </div>
              <div className="relative flex-[1_1_250px] rounded-[4px] border-[1.5px] border-[#11142a] px-5 py-[18px] text-[16px] dark:border-[#3e466e] dark:bg-[#121521]">
                <strong className="font-semibold">LDG-2026-0042</strong>
                <div className="mb-3.5 text-[#4a4f6e] dark:text-[#a2aad0]">Karim Traders</div>
                <div className="flex justify-between border-t border-[#d5d9f3] py-1.5 dark:border-[#2a3150]">
                  <span>Pro Monthly</span>
                  <span>2,500.00</span>
                </div>
                <div className="flex justify-between border-t border-[#d5d9f3] py-1.5 dark:border-[#2a3150]">
                  <span>VAT 15%</span>
                  <span>375.00</span>
                </div>
                <div className="flex justify-between border-t-2 border-[#11142a] pt-2 font-semibold dark:border-[#3e466e]">
                  <span>Total</span>
                  <span>BDT 2,875.00</span>
                </div>
                <div
                  className={`ldg-home-stamp ${displayFontClass} absolute top-3 right-3.5 -rotate-12 rounded-[5px] border-[3px] border-[#0b6b45] px-3 py-1.5 text-[24px] leading-none font-bold text-[#0b6b45] dark:border-[#4ade9e] dark:text-[#4ade9e]`}
                  style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
                >
                  PAID
                </div>
              </div>
            </article>

            <article className="flex min-w-0 flex-[2_1_320px] flex-col justify-between gap-[22px] rounded-[10px] bg-[#2336c9] p-[clamp(20px,2.6vw,32px)] text-white">
              <div>
                <h3
                  className={`${displayFontClass} mb-2 text-[28px] leading-[1.1] font-bold`}
                  style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
                >
                  Pause, resume, cancel
                </h3>
                <p className="m-0">
                  Now, or at the end of the period. Every change stays on record.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] bg-white px-4 py-3.5 text-[#11142a] dark:bg-[#141724] dark:text-[#f2f4f2]">
                <span>
                  <strong className="font-semibold">Padma Coaching</strong>
                  <br />
                  {paused ? "Paused, no invoice in January" : "Active, renews 1 Jan"}
                </span>
                <button
                  type="button"
                  onClick={() => setPaused((prev) => !prev)}
                  className="min-h-[44px] cursor-pointer rounded-[6px] border-0 bg-[#ffe14a] px-5 font-semibold text-[#11142a] transition-opacity hover:opacity-90"
                >
                  {paused ? "Resume" : "Pause"}
                </button>
              </div>
            </article>

            <article className="flex min-w-0 flex-[2_1_320px] flex-col gap-[18px] rounded-[10px] bg-[#ffe14a] p-[clamp(20px,2.6vw,32px)] text-[#11142a]">
              <h3
                className={`${displayFontClass} m-0 text-[28px] leading-[1.1] font-bold`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                VAT, worked out for you
              </h3>
              <label htmlFor="vat-price" className="text-[16px]">
                Plan price in BDT
              </label>
              <input
                id="vat-price"
                type="number"
                min={0}
                step={100}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="-mt-2.5 h-[52px] w-full rounded-[6px] border-2 border-[#11142a] bg-white px-3.5 text-[22px] text-[#11142a]"
              />
              <div className="flex flex-wrap justify-between gap-2 text-[18px]">
                <span>+ 15% VAT {vat}</span>
                <strong className="font-bold">= {vatTotal}</strong>
              </div>
            </article>

            <article className="flex min-w-0 flex-[3_1_440px] flex-wrap items-center gap-7 rounded-[10px] bg-white p-[clamp(20px,2.6vw,32px)] transition-colors dark:border dark:border-[#2a3150] dark:bg-[#181c2c] dark:text-[#f2f4f2]">
              <div className="flex-[1_1_210px]">
                <h3
                  className={`${displayFontClass} mb-2 text-[28px] leading-[1.1] font-bold`}
                  style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
                >
                  Several businesses, one login
                </h3>
                <p className="m-0 dark:text-[#c7cde8]">
                  Bring owners and admins onto the same team, and switch business without signing out.
                </p>
              </div>
              <div className="flex flex-[1_1_250px] flex-col gap-2">
                <div className="flex justify-between rounded-[6px] bg-[#11142a] px-4 py-[13px] text-white dark:bg-[#2336c9]">
                  <span>Dhanmondi branch</span>
                  <span>Open now</span>
                </div>
                <div className="flex justify-between rounded-[6px] border-[1.5px] border-[#b9bfe8] px-4 py-3 dark:border-[#2e3554] dark:text-[#d3d6ea]">
                  <span>Uttara branch</span>
                  <span>Switch</span>
                </div>
                <div className="flex justify-between rounded-[6px] border-[1.5px] border-[#b9bfe8] px-4 py-3 dark:border-[#2e3554] dark:text-[#d3d6ea]">
                  <span>Online shop</span>
                  <span>Switch</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 6 Revenue */}
      <section className="bg-[#2336c9] px-[clamp(16px,5vw,96px)] py-16 text-white">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-end gap-x-[72px] gap-y-12">
          <div className="flex flex-col gap-7">
            <h2
              className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              See next month before it starts.
            </h2>
            <div>
              <div
                className={`${displayFontClass} text-[clamp(48px,6vw,84px)] leading-none font-bold tracking-[-0.04em]`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                BDT 38,900
              </div>
              <div className="mt-2 text-[18px]">recurring revenue a month</div>
            </div>
            <div className="border-t-[1.5px] border-[#8e9aff]">
              <div className="flex justify-between border-b border-[#5b6af0] py-3">
                <strong className="font-semibold">Renewing in the next 30 days</strong>
                <strong className="font-semibold">13</strong>
              </div>
              <div className="flex justify-between border-b border-[#5b6af0] py-3">
                <span>1 Jan, Karim Traders</span>
                <span>2,500</span>
              </div>
              <div className="flex justify-between border-b border-[#5b6af0] py-3">
                <span>1 Jan, Padma Coaching</span>
                <span>2,500</span>
              </div>
              <div className="flex justify-between py-3">
                <span>1 Jan, Sundarban Foods</span>
                <span>1,200</span>
              </div>
            </div>
          </div>

          <div role="img" aria-label="Sample monthly recurring revenue rising from 12,400 in January to 38,900 taka in December">
            <div className="flex h-[380px] items-end gap-[clamp(4px,0.8vw,12px)] border-b-2 border-white">
              {REVENUE_SERIES.map((val, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-[3px]"
                  style={{
                    height: `${((val / 38.9) * 100).toFixed(1)}%`,
                    background: i === 11 ? "#ffe14a" : "#8e9aff",
                  }}
                />
              ))}
            </div>
            <div className="flex gap-[clamp(4px,0.8vw,12px)] pt-2 text-[14px]">
              {Array.from(MONTH_LETTERS).map((letter, i) => (
                <span key={i} className="flex-1 text-center">
                  {letter}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7 AI */}
      <section id="ai" className="scroll-mt-16 px-[clamp(16px,5vw,96px)] py-16">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-x-[72px] gap-y-12">
          <div className="flex flex-col gap-5">
            <h2
              className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              Ask your register a question.
            </h2>
            <p className="m-0 max-w-[44ch] text-[19px]">
              Ledgerly AI reads your own billing records and answers in plain words. Try one:
            </p>
            <div className="flex flex-col gap-2.5">
              {ASKS.map((item, i) => {
                const active = i === ask;
                return (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => setAsk(i)}
                    aria-pressed={active}
                    className={`min-h-[52px] cursor-pointer rounded-[6px] border-2 px-[18px] py-3 text-left font-medium transition-colors ${
                      active
                        ? "border-[#11142a] bg-[#ffe14a] text-[#11142a]"
                        : "border-[#11142a] bg-white text-[#11142a] hover:bg-[#f5f6fa] dark:border-[#3e466e] dark:bg-[#181c2c] dark:text-[#f2f4f2] dark:hover:bg-[#22273d]"
                    }`}
                  >
                    {item.q}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            aria-live="polite"
            className="flex min-h-[340px] flex-col gap-[18px] rounded-[10px] bg-[#ececef] p-[clamp(20px,2.6vw,32px)] transition-colors dark:border dark:border-[#2a3150] dark:bg-[#12141c]"
          >
            <div className="max-w-[85%] self-end rounded-[16px] rounded-br-[4px] bg-[#2336c9] px-[18px] py-[13px] text-white">
              {curAsk.q}
            </div>
            <div className="flex flex-col gap-3.5 rounded-[16px] rounded-bl-[4px] bg-white px-[22px] py-5 dark:border dark:border-[#2a3150] dark:bg-[#181c2c] dark:text-[#f2f4f2]">
              <div className="text-[19px]">{curAsk.a}</div>
              <div>
                {curAsk.rows.map((row) => (
                  <div
                    key={row.l}
                    className="flex justify-between gap-4 border-t border-[#c9cee9] py-[11px] dark:border-[#2a3150]"
                  >
                    <span>{row.l}</span>
                    <strong className="text-right font-semibold">{row.v}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Customer view */}
      <section className="overflow-hidden bg-[#ffe14a] px-[clamp(16px,5vw,96px)] pt-16 text-[#11142a]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] items-center gap-x-10 gap-y-12">
          <div className="flex flex-col gap-[18px] pb-[72px]">
            <h2
              className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              Your customer pays straight from the invoice.
            </h2>
            <p className="m-0 text-[19px]">
              They open the invoice link, pay by card on a secure Stripe page, and the invoice marks itself paid. You type nothing.
            </p>
          </div>

          <div className="flex h-[460px] w-[min(100%,290px)] flex-col gap-3.5 justify-self-center rounded-t-[40px] border-[10px] border-b-0 border-[#11142a] bg-white px-5 py-9 text-[16px] dark:bg-[#141724] dark:text-[#f2f4f2]">
            <span className="text-[#4a4f6e] dark:text-[#a2aad0]">Invoice LDG-2026-0040</span>
            <strong
              className={`${displayFontClass} text-[34px] leading-none`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              BDT 4,025.00
            </strong>
            <span>For Meghna Clinic, due 8 Dec 2026</span>
            <div className="flex justify-between border-t border-[#c9cee9] pt-3 dark:border-[#2a3150]">
              <span>POS Monthly</span>
              <span>3,500.00</span>
            </div>
            <div className="flex justify-between">
              <span>VAT 15%</span>
              <span>525.00</span>
            </div>
            <div className="mt-3.5 rounded-[8px] bg-[#2336c9] p-[15px] text-center font-semibold text-white">
              Pay by card
            </div>
            <span className="text-center text-[#4a4f6e] dark:text-[#a2aad0]">Download PDF</span>
          </div>

          <div className="flex h-[400px] w-[min(100%,290px)] flex-col items-center gap-3.5 self-end justify-self-center rounded-t-[40px] border-[10px] border-b-0 border-[#11142a] bg-[#2336c9] px-[18px] pt-14 pb-5 text-center text-[16px] text-white">
            <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true">
              <circle cx="46" cy="46" r="46" fill="#ffe14a" />
              <path
                d="M27 47l13 13 26-28"
                fill="none"
                stroke="#11142a"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <strong
              className={`${displayFontClass} text-[30px] leading-[1.1]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              Payment received
            </strong>
            <span>BDT 4,025.00 for LDG-2026-0040. Your receipt is ready.</span>
          </div>
        </div>
      </section>

      {/* 9 Industries */}
      <section className="bg-[#ececef] px-[clamp(16px,5vw,96px)] py-16 transition-colors dark:bg-[#12141c]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-9">
          <h2
            className={`${displayFontClass} m-0 max-w-[20ch] text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
            style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
          >
            Built for work that repeats every month.
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {TRADES.map((t, i) => {
              const active = i === trade;
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setTrade(i)}
                  aria-pressed={active}
                  className={`min-h-[48px] cursor-pointer rounded-[6px] border-2 px-[22px] font-semibold transition-colors ${
                    active
                      ? "border-[#11142a] bg-[#11142a] text-white dark:border-[#ffe14a] dark:bg-[#ffe14a] dark:text-[#11142a]"
                      : "border-[#11142a] bg-transparent text-[#11142a] hover:bg-[#11142a]/5 dark:border-[#3e466e] dark:text-[#f2f4f2] dark:hover:bg-white/5"
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
          <div
            aria-live="polite"
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-center gap-x-16 gap-y-9 rounded-[10px] bg-white p-[clamp(24px,4vw,52px)] transition-colors dark:border dark:border-[#2a3150] dark:bg-[#181c2c] dark:text-[#f2f4f2]"
          >
            <div>
              <h3
                className={`${displayFontClass} mb-3 text-[36px] leading-[1.08] font-bold tracking-[-0.02em]`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                {curTrade.head}
              </h3>
              <p className="m-0 text-[19px] dark:text-[#c7cde8]">{curTrade.text}</p>
            </div>
            <div>
              {curTrade.plans.map((p) => (
                <div
                  key={p.n}
                  className="flex justify-between gap-4 border-b border-[#c9cee9] py-[15px] text-[18px] dark:border-[#2a3150]"
                >
                  <span>{p.n}</span>
                  <strong className="font-semibold whitespace-nowrap">{p.v}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10 Comparison */}
      <section className="px-[clamp(16px,5vw,96px)] py-16">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-9">
          <h2
            className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
            style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
          >
            Notebook, Excel or Ledgerly?
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-[17px]">
              <thead>
                <tr>
                  <th scope="col" className="w-[28%] border-b-2 border-[#11142a] py-4 pr-4 dark:border-[#3e466e]" />
                  <th scope="col" className="w-[22%] border-b-2 border-[#11142a] p-4 font-semibold dark:border-[#3e466e]">
                    Notebook
                  </th>
                  <th scope="col" className="w-[22%] border-b-2 border-[#11142a] p-4 font-semibold dark:border-[#3e466e]">
                    Excel
                  </th>
                  <th
                    scope="col"
                    className={`${displayFontClass} w-[28%] border-b-2 border-[#11142a] bg-[#2336c9] px-6 py-4 text-[22px] text-white dark:border-[#3e466e]`}
                    style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
                  >
                    Ledgerly
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="border-b border-[#c9cee9] py-4 pr-4 font-semibold dark:border-[#232942]">
                    Monthly invoices
                  </th>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">Written by hand</td>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">Copied and edited</td>
                  <td className="border-b border-[#5b6af0] bg-[#2336c9] px-6 py-4 font-medium text-white">
                    Created and numbered
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b border-[#c9cee9] py-4 pr-4 font-semibold dark:border-[#232942]">
                    VAT
                  </th>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">Calculator</td>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">Your own formula</td>
                  <td className="border-b border-[#5b6af0] bg-[#2336c9] px-6 py-4 font-medium text-white">
                    Added to every invoice
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b border-[#c9cee9] py-4 pr-4 font-semibold dark:border-[#232942]">
                    Card payment
                  </th>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">No</td>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">No</td>
                  <td className="border-b border-[#5b6af0] bg-[#2336c9] px-6 py-4 font-medium text-white">
                    Link on the invoice
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="border-b border-[#c9cee9] py-4 pr-4 font-semibold dark:border-[#232942]">
                    Who owes you
                  </th>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">Turn the pages</td>
                  <td className="border-b border-[#c9cee9] p-4 dark:border-[#232942]">If it is up to date</td>
                  <td className="border-b border-[#5b6af0] bg-[#2336c9] px-6 py-4 font-medium text-white">
                    One column, always current
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-4 pr-4 font-semibold">
                    Pauses and changes
                  </th>
                  <td className="p-4">A note in the margin</td>
                  <td className="p-4">Overwritten</td>
                  <td className="bg-[#2336c9] px-6 py-4 font-medium text-white">Kept with the date</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 11 Pricing */}
      <section id="pricing" className="scroll-mt-16 bg-[#11142a] px-[clamp(16px,5vw,96px)] py-16 text-white">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-4">
            <h2
              className={`${displayFontClass} m-0 text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              One price, everything included.
            </h2>
            <p className="m-0 max-w-[40ch] text-[#d3d6ea]">
              Every plan has every feature. You only choose how often you pay.
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] items-stretch gap-5">
            <div className="flex flex-col gap-3 rounded-[10px] border-[1.5px] border-[#6a7099] p-7">
              <span className="text-[20px] font-semibold">Monthly</span>
              <strong
                className={`${displayFontClass} text-[48px] leading-none tracking-[-0.03em]`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                BDT 500
              </strong>
              <span className="text-[#d3d6ea]">every month, cancel anytime</span>
              <ul className="mt-2 flex flex-1 flex-col gap-2 border-t border-[#4a4f77] pt-4 text-[15px] text-[#e5e8f7]">
                <li>• Unlimited products &amp; billing plans</li>
                <li>• Automated VAT invoices (PDF &amp; pay link)</li>
                <li>• Stripe card checkout (no customer login)</li>
                <li>• Pause, resume &amp; cancel subscriptions</li>
                <li>• MRR, churn &amp; upcoming renewals</li>
                <li>• Owner &amp; Admin team roles</li>
                <li>• Ask Ledgerly AI inside dashboard</li>
              </ul>
              <Link
                href="/register"
                className="mt-auto rounded-[6px] border-[1.5px] border-white p-[13px] text-center font-semibold text-white transition-colors hover:bg-white/10"
              >
                Create account
              </Link>
            </div>

            <div className="flex flex-col gap-3 rounded-[10px] bg-[#ffe14a] p-7 text-[#11142a]">
              <span className="flex items-center justify-between text-[20px] font-semibold">
                <span>6 months</span>
                <span className="rounded-[4px] bg-[#11142a] px-2.5 py-1 text-[14px] text-white">
                  Best value
                </span>
              </span>
              <strong
                className={`${displayFontClass} text-[48px] leading-none tracking-[-0.03em]`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                BDT 2,500
              </strong>
              <span>about BDT 417 a month, saves BDT 500</span>
              <ul className="mt-2 flex flex-1 flex-col gap-2 border-t border-[#11142a]/20 pt-4 text-[15px] font-medium text-[#11142a]">
                <li>• Everything in Monthly, locked for 6 months</li>
                <li>• Save BDT 500 compared to monthly billing</li>
                <li>• Automated VAT invoices (PDF &amp; pay link)</li>
                <li>• Stripe card checkout &amp; offline payments</li>
                <li>• Full MRR, ARR &amp; churn analytics</li>
                <li>• Multiple businesses under one login</li>
                <li>• Sandbox simulation clock &amp; Ledgerly AI</li>
              </ul>
              <Link
                href="/register"
                className="mt-auto rounded-[6px] bg-[#11142a] p-3.5 text-center font-semibold text-white transition-opacity hover:opacity-90"
              >
                Create account
              </Link>
            </div>

            <div className="flex flex-col gap-3 rounded-[10px] border-[1.5px] border-[#6a7099] p-7">
              <span className="text-[20px] font-semibold">Yearly</span>
              <strong
                className={`${displayFontClass} text-[48px] leading-none tracking-[-0.03em]`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                BDT 5,500
              </strong>
              <span className="text-[#d3d6ea]">about BDT 458 a month, saves BDT 500</span>
              <ul className="mt-2 flex flex-1 flex-col gap-2 border-t border-[#4a4f77] pt-4 text-[15px] text-[#e5e8f7]">
                <li>• Everything in Monthly for a full year</li>
                <li>• Save BDT 500 compared to monthly billing</li>
                <li>• Automated VAT invoices (PDF &amp; pay link)</li>
                <li>• Stripe card checkout &amp; offline payments</li>
                <li>• Full MRR, ARR, churn &amp; activity logs</li>
                <li>• Multiple businesses under one login</li>
                <li>• Sandbox simulation clock &amp; Ledgerly AI</li>
              </ul>
              <Link
                href="/register"
                className="mt-auto rounded-[6px] border-[1.5px] border-white p-[13px] text-center font-semibold text-white transition-colors hover:bg-white/10"
              >
                Create account
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-center gap-x-16 gap-y-7 rounded-[10px] bg-[#2336c9] p-[clamp(24px,3vw,40px)]">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cust" className="flex justify-between gap-3">
                <span>Customers you bill each month</span>
                <strong className="font-bold">{cust}</strong>
              </label>
              <input
                id="cust"
                type="range"
                min={5}
                max={300}
                step={5}
                value={cust}
                onChange={(e) => setCust(Number(e.target.value))}
              />
              <label htmlFor="mins" className="flex justify-between gap-3">
                <span>Minutes you spend on each one</span>
                <strong className="font-bold">{mins}</strong>
              </label>
              <input
                id="mins"
                type="range"
                min={1}
                max={30}
                step={1}
                value={mins}
                onChange={(e) => setMins(Number(e.target.value))}
              />
            </div>
            <div>
              <div
                className={`${displayFontClass} text-[clamp(44px,5vw,72px)] leading-none font-bold tracking-[-0.03em]`}
                style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
              >
                {hours} hours
              </div>
              <div className="mt-2.5 text-[18px]">
                of billing by hand each month. On the monthly plan, Ledgerly costs BDT {perCustomer} per customer.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12 FAQ + Closing CTA (footer lives in layout.tsx — kept unchanged) */}
      <section id="questions" className="scroll-mt-16 px-[clamp(16px,5vw,96px)] py-16">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-x-[72px] gap-y-10">
          <div>
            <h2
              className={`${displayFontClass} mb-[18px] text-[clamp(34px,4vw,54px)] leading-[1.04] font-bold tracking-[-0.03em]`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              Questions owners ask first.
            </h2>
            <p className="m-0 text-[19px]">
              Something else?{" "}
              <a href="#ai" className="font-semibold text-[#2336c9] underline dark:text-[#8e9aff]">
                Ask Ledgerly AI
              </a>
            </p>
          </div>
          <div className="border-t-2 border-[#11142a] dark:border-[#3e466e]">
            {FAQS.map((item) => (
              <details key={item.q} open={item.open} className="border-b border-[#b9bfe8] dark:border-[#2a3150]">
                <summary className="flex items-center justify-between gap-4 py-[17px] text-[19px] font-semibold">
                  <span>{item.q}</span>
                  <span
                    className="ldg-home-plus text-[26px] leading-none transition-transform duration-200"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mb-[18px]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-[#ffe14a] px-[clamp(16px,5vw,96px)] py-[70px] text-[#11142a]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-12">
          <div className="flex-[1_1_420px]">
            <h2
              className={`${displayFontClass} mb-7 text-[clamp(42px,5.4vw,76px)] leading-none font-bold tracking-[-0.035em] text-balance`}
              style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
            >
              Set up your first plan today.
            </h2>
            <Link
              href="/register"
              className="inline-block rounded-[6px] bg-[#11142a] px-[30px] py-[17px] text-[19px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Create account
            </Link>
          </div>
          <div
            aria-hidden="true"
            className={`${displayFontClass} -rotate-9 rounded-[16px] border-[9px] border-[#2336c9] px-11 py-[18px] text-[clamp(72px,10vw,150px)] leading-none font-bold tracking-[-0.02em] text-[#2336c9]`}
            style={{ fontFamily: "var(--font-familjen-grotesk), sans-serif" }}
          >
            PAID
          </div>
        </div>
      </section>
    </div>
  );
}
