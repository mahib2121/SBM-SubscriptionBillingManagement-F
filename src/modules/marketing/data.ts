import {
  ChartNoAxesCombined,
  CheckCircle2,
  CreditCard,
  FileText,
  Layers,
  Package,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Users,
  WalletCards,
  Clock3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type MarketingFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
  highlights: readonly string[];
};

export const features: readonly MarketingFeature[] = [
  {
    icon: Package,
    title: "Products & flexible plans",
    description:
      "Model recurring or one-time offerings with tiers, billing intervals, trial periods and add-ons your customers understand.",
    highlights: [
      "Recurring and one-time pricing",
      "Monthly, yearly or custom billing intervals",
      "Trials, tiers and add-ons",
    ],
  },
  {
    icon: Repeat2,
    title: "Recurring subscriptions",
    description:
      "Start, pause, resume or cancel subscriptions with clear billing timelines and predictable period-end behaviour.",
    highlights: [
      "Clear billing period timelines",
      "Pause, resume and cancel flows",
      "Renewal tracking before it arrives",
    ],
  },
  {
    icon: FileText,
    title: "Invoices that get paid",
    description:
      "Generate itemized invoices with due dates, payment links and clean records for every billing cycle.",
    highlights: [
      "Itemized invoices for every cycle",
      "Due dates and payment links",
      "Overdue balances at a glance",
    ],
  },
  {
    icon: CreditCard,
    title: "Payments & gateways",
    description:
      "Record payments, connect your payment gateways and keep every transaction tied back to its invoice.",
    highlights: [
      "Record manual or gateway payments",
      "Connect your payment gateways",
      "Every payment linked to an invoice",
    ],
  },
  {
    icon: ChartNoAxesCombined,
    title: "Revenue analytics",
    description:
      "Track MRR, active subscriptions, churn, overdue balances and upcoming renewals from one focused dashboard.",
    highlights: [
      "MRR and active subscription trends",
      "Churn and overdue reporting",
      "Upcoming renewals overview",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Team access & audit trail",
    description:
      "Invite teammates, assign role-based permissions and keep a complete activity log across your workspace.",
    highlights: [
      "Role-based team permissions",
      "Multi-tenant merchant workspaces",
      "Complete activity audit log",
    ],
  },
];

export type MarketingStep = {
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
  details: readonly string[];
  outcome: string;
};

export const steps: readonly MarketingStep[] = [
  {
    number: "01",
    icon: Sparkles,
    title: "Create your workspace",
    description:
      "Sign up in minutes and open your merchant workspace. No setup calls or technical onboarding required.",
    details: [
      "Create your account and sign in securely",
      "Open your dedicated merchant workspace",
      "Invite teammates when you are ready",
    ],
    outcome: "A ready-to-use billing workspace",
  },
  {
    number: "02",
    icon: Layers,
    title: "Add products & plans",
    description:
      "Define your pricing, billing cadence and trial periods so every subscription starts on the right terms.",
    details: [
      "Create products for each offering",
      "Set prices and billing intervals",
      "Add trials, tiers and plan details",
    ],
    outcome: "Reusable plans ready to sell",
  },
  {
    number: "03",
    icon: Users,
    title: "Add customers & subscribe",
    description:
      "Create customer billing profiles and put them on a plan with a few clicks — recurring revenue starts here.",
    details: [
      "Add customer contact and billing details",
      "Assign a plan and billing start date",
      "Review the subscription timeline",
    ],
    outcome: "Active subscriptions with clear terms",
  },
  {
    number: "04",
    icon: ChartNoAxesCombined,
    title: "Invoice, collect & track",
    description:
      "Send invoices, record payments and watch MRR, renewals and overdue balances in real time.",
    details: [
      "Generate and share invoices for each cycle",
      "Record payments against invoices",
      "Monitor MRR, renewals and overdue balances",
    ],
    outcome: "Predictable, visible recurring revenue",
  },
];

export type MarketingBenefit = {
  icon: LucideIcon;
  title: string;
  description: string;
  highlight: string;
};

export const benefits: readonly MarketingBenefit[] = [
  {
    icon: Clock3,
    title: "Never miss a renewal",
    description:
      "Trials and billing periods stay in sync, with upcoming renewals visible before they arrive.",
    highlight: "Renewals visible 30 days ahead",
  },
  {
    icon: WalletCards,
    title: "Collect payments faster",
    description:
      "Clear invoices and overdue tracking make it easy to follow up and get paid on time.",
    highlight: "Payment links on every invoice",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Know your numbers",
    description:
      "See MRR, active subscriptions and overdue balances without exporting a single spreadsheet.",
    highlight: "MRR and churn at a glance",
  },
  {
    icon: ShieldCheck,
    title: "Grow with confidence",
    description:
      "Multi-tenant workspaces and role-based permissions keep the right people in control.",
    highlight: "Role-based team access",
  },
];

export type MarketingCapability = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export const additionalCapabilities: readonly MarketingCapability[] = [
  {
    icon: CheckCircle2,
    title: "Trial & period tracking",
    description:
      "Keep trial end dates and renewal dates aligned so customers are billed on the right day, every time.",
  },
  {
    icon: WalletCards,
    title: "Gateway connections",
    description:
      "Connect the payment gateways your customers already use and keep every transaction reconciled.",
  },
  {
    icon: Users,
    title: "Role-based team access",
    description:
      "Give teammates only the access they need with clear roles and workspace-level permissions.",
  },
  {
    icon: ShieldCheck,
    title: "Activity audit log",
    description:
      "Follow every important change across customers, plans, invoices and payments in one trail.",
  },
  {
    icon: FileText,
    title: "Payment links & follow-ups",
    description:
      "Share clear invoice payment links and spot overdue balances before they become a problem.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Live revenue reporting",
    description:
      "See MRR trends, active subscriptions and churn signals update as your business moves.",
  },
];

export type PricingPlan = {
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: readonly string[];
  cta: string;
  highlighted: boolean;
};

export const pricingPlans: readonly PricingPlan[] = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    description: "For founders validating their first subscription offer.",
    features: [
      "Up to 25 active subscriptions",
      "Products & plans",
      "Invoicing & payment tracking",
      "Single merchant workspace",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$49",
    cadence: "per month",
    description: "For growing SaaS teams ready to automate recurring revenue.",
    features: [
      "Unlimited subscriptions",
      "Team roles & permissions",
      "Revenue analytics & reporting",
      "Payment gateway connections",
      "Priority email support",
    ],
    cta: "Get Started",
    highlighted: true,
  },
  {
    name: "Scale",
    price: "$149",
    cadence: "per month",
    description: "For established businesses with complex billing operations.",
    features: [
      "Everything in Growth",
      "Multiple merchant workspaces",
      "Advanced activity audit log",
      "Custom onboarding",
      "Dedicated support",
    ],
    cta: "Get Started",
    highlighted: false,
  },
];

export type PricingComparisonValue = boolean | string;

export type PricingComparisonRow = {
  feature: string;
  values: readonly [
    PricingComparisonValue,
    PricingComparisonValue,
    PricingComparisonValue,
  ];
};

export const pricingComparisonRows: readonly PricingComparisonRow[] = [
  {
    feature: "Active subscriptions",
    values: ["Up to 25", "Unlimited", "Unlimited"],
  },
  { feature: "Products & plans", values: [true, true, true] },
  { feature: "Invoices & payment tracking", values: [true, true, true] },
  { feature: "Merchant workspaces", values: ["1", "1", "Multiple"] },
  { feature: "Team roles & permissions", values: [false, true, true] },
  { feature: "Revenue analytics & reporting", values: [false, true, true] },
  { feature: "Payment gateway connections", values: [false, true, true] },
  { feature: "Advanced activity audit log", values: [false, false, true] },
  { feature: "Custom onboarding", values: [false, false, true] },
  { feature: "Support", values: ["Community", "Priority email", "Dedicated"] },
];

export type PricingFaq = {
  question: string;
  answer: string;
};

export const pricingFaqs: readonly PricingFaq[] = [
  {
    question: "Can I start without a credit card?",
    answer:
      "Yes. The Starter plan is free forever and does not require a credit card. You can upgrade to a paid plan only when your subscription volume grows.",
  },
  {
    question: "What counts as an active subscription?",
    answer:
      "Any subscription that is currently active or in a trial period counts toward your plan limit. Cancelled subscriptions are not counted.",
  },
  {
    question: "Can I change plans later?",
    answer:
      "Absolutely. You can upgrade, downgrade or cancel your plan at any time. Changes take effect on your next billing cycle.",
  },
  {
    question: "Do paid plans include payment gateway connections?",
    answer:
      "Growth and Scale include payment gateway connections so payments recorded through your gateway stay tied to the right invoices.",
  },
  {
    question: "Which plan is right for a growing team?",
    answer:
      "Growth is designed for teams that need unlimited subscriptions, role-based permissions, revenue analytics and gateway connections. Scale adds multiple workspaces, an advanced audit log and dedicated support.",
  },
];
