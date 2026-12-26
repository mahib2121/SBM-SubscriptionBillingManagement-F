# UI_REDESIGN.md: home page, light and dark theme, motion

Instructions for Claude Code in the Ledgerly frontend repo. Read `CLAUDE.md`, `AGENTS.md` and `src/features/README.md` first.
Checked against `dev` at `ed1ec2d` (Next.js 16.5.3, React 19.3.1, Tailwind 4). The code in section 2 was run in this repo: it builds, lints and works in a browser. Use it as written.

## 1. Goal and limits

Build:

1. A public home page at `/`.
2. Light, dark and system themes across the whole app.
3. Motion: GSAP for animation, Lenis for smooth scrolling on the home page.
4. A visual polish pass on the login, public and dashboard screens.

Do not change API calls, hooks, query keys, schemas, permissions or money formatting. This is a UI task. If a screen has a data bug, report it instead of fixing it here.

Work on `feat/ui-redesign`, branched from `dev`. One commit per phase, pushed after each. Do not merge.

## 2. Phase 1: foundation

```bash
npm i gsap @gsap/react lenis next-themes
```

GSAP is free, including its plugins. Do not add another animation library.

### 2.1 Theme

`src/providers/theme-provider.tsx`

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
```

In `src/app/layout.tsx`, add `suppressHydrationWarning` to `<html>` and wrap `<AppProviders>` in `<ThemeProvider>`.

`src/components/layout/theme-toggle.tsx`

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Both icons are always rendered and CSS picks one, so there is no hydration mismatch. */
export function ThemeToggle() {
  const { setTheme } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Change theme">
          <Sun className="dark:hidden" />
          <Moon className="hidden dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Put `<ThemeToggle />` in the home page nav, the dashboard top bar (before `UserMenu`), the auth layout and the public layout.

In `src/components/ui/sonner.tsx`, read `const { theme } = useTheme()` and pass `theme={theme as ToasterProps["theme"]}` to `<Sonner>`.

### 2.2 Colours (`src/app/globals.css`)

Add `color-scheme: light;` to `:root`, and change these light values so badge text reaches 4.5:1 contrast:

```css
--success: oklch(0.5 0.13 155);
--warning: oklch(0.52 0.12 70);
--danger: oklch(0.53 0.2 27);
```

Add this block after `:root`. Every pair in it has been measured at 5.9:1 or better:

```css
.dark {
  color-scheme: dark;

  --background: oklch(0.17 0.012 255);
  --foreground: oklch(0.94 0.006 250);
  --card: oklch(0.205 0.013 255);
  --card-foreground: oklch(0.94 0.006 250);
  --popover: oklch(0.225 0.014 255);
  --popover-foreground: oklch(0.94 0.006 250);

  --primary: oklch(0.72 0.12 245);
  --primary-foreground: oklch(0.18 0.03 250);

  --secondary: oklch(0.265 0.014 255);
  --secondary-foreground: oklch(0.92 0.008 250);
  --muted: oklch(0.25 0.013 255);
  --muted-foreground: oklch(0.71 0.015 255);
  --accent: oklch(0.285 0.03 245);
  --accent-foreground: oklch(0.9 0.04 245);
  --destructive: oklch(0.7 0.17 25);
  --destructive-foreground: oklch(0.18 0.03 25);

  --border: oklch(0.31 0.014 255);
  --input: oklch(0.36 0.016 255);
  --ring: oklch(0.72 0.12 245);

  --success: oklch(0.78 0.13 155);
  --success-soft: oklch(0.29 0.05 155);
  --warning: oklch(0.82 0.13 80);
  --warning-soft: oklch(0.31 0.05 75);
  --danger: oklch(0.75 0.15 25);
  --danger-soft: oklch(0.3 0.07 25);
  --info: oklch(0.77 0.11 245);
  --info-soft: oklch(0.29 0.05 245);
  --neutral-soft: oklch(0.28 0.01 255);

  --sidebar: oklch(0.19 0.012 255);
  --sidebar-foreground: oklch(0.86 0.01 250);
  --sidebar-border: oklch(0.29 0.013 255);
  --sidebar-accent: oklch(0.285 0.03 245);
  --sidebar-accent-foreground: oklch(0.92 0.04 245);
}
```

Every colour in a component must come from a token (`bg-card`, `text-muted-foreground`). No hex values, no `bg-white`, no `text-gray-500`. The app already follows this, so the block above themes every existing screen.

### 2.3 Motion

`src/lib/gsap.ts`

```ts
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Import gsap from this file only, so plugins are always registered exactly once.
gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, ScrollTrigger, useGSAP };
```

`src/providers/smooth-scroll.tsx`

```tsx
"use client";

import Lenis from "lenis";
import { useEffect } from "react";

import "lenis/dist/lenis.css";

import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Marketing pages only. Lenis runs on GSAP's ticker so ScrollTrigger and the scroll never drift apart. */
export function SmoothScroll() {
  useEffect(() => {
    // Lenis honours prefers-reduced-motion by itself (respectReducedMotion is on by default).
    const lenis = new Lenis({ anchors: { offset: -72 }, autoToggle: true, stopInertiaOnNavigate: true });
    const raf = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33); // GSAP's default
      lenis.destroy();
    };
  }, []);

  return null;
}
```

`src/features/marketing/components/reveal.tsx`

```tsx
"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

/** Fades its [data-reveal] children up once, when they scroll into view. Without JS or with reduced motion they are simply visible. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-reveal]", {
          y: 24,
          autoAlpha: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
```

Rules:

- `<SmoothScroll />` goes in the home page layout **only**. Never in the dashboard: it interferes with tables, dialogs and dropdowns that scroll on their own.
- Every GSAP animation runs inside `useGSAP` with a `scope`, and inside `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. With reduced motion, everything is simply visible.
- Animate only `transform` and opacity.
- Put a section's `id` on the `<section>`, never on an element that GSAP moves. Otherwise nav links stop at the wrong place.
- Anything scrollable inside the home page gets `data-lenis-prevent`.

### 2.4 Route for the home page

Delete `src/app/page.tsx`. Create `src/app/(marketing)/layout.tsx` and `src/app/(marketing)/page.tsx`.

In `src/proxy.ts`, make `/` public by adding this before the `PUBLIC_PREFIXES` check:

```ts
// The marketing home page is public for everyone, logged in or not.
if (pathname === "/") return NextResponse.next();
```

Then simplify the line that sets `next`, because `/` no longer reaches it. Delete `.next` before running the type-check, or it reports the old `page.tsx`.

### 2.5 shadcn/ui

`components/ui` was written by hand, so the shadcn CLI has no config yet. Do **not** run `shadcn init`: it can overwrite `globals.css`. Create `components.json` instead:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

Then `npx shadcn@latest add accordion` works. After any `add`, change `import { cn } from "cn"` to `import { cn } from "@/lib/utils"` and run `npm uninstall cn`. Never let the CLI overwrite a component that already exists.

**Phase 1 is done when** every existing page is readable in both themes, the choice survives a reload, and a logged-out visit to `/dashboard` still goes to `/login`.

## 3. Phase 2: home page

Files go in `src/features/marketing/components/`, one per section. The page stays a server component; only the animated parts are client components.

### 3.1 Design direction

The reader runs a small software or service business and chases renewals in a spreadsheet. The page has one job: get them to create an account.

- Keep the existing look: neutral greys, one ledger blue, Geist, hairline borders. The product itself is the visual. Build product pictures from real components (`StatusBadge`, `Money`, `Card`) with sample data, not screenshots or stock art.
- Money and invoice numbers use tabular figures. That ledger look is the page's character.
- One memorable moment only: the billing cycle in 3.3. Everything else stays quiet.
- Avoid: gradient text, glowing blobs, glass cards, purple, emoji, a small pill above the headline, tiny uppercase labels above every section, and grids of identical icon cards.
- Text is left-aligned. Headlines are sentence case, at most two lines on desktop. Body text is 16px or larger, lines under 70 characters.

### 3.2 Sections and copy

Use this copy. Do not add claims.

| # | Section (`id`) | Content |
| --- | --- | --- |
| 1 | Nav | Brand; links: How it works, Features, Questions; theme toggle; "Log in"; "Create account". On mobile, the links go in a `Sheet`. Sticky, 64px tall, with a border that appears after scrolling |
| 2 | Hero | H1: "Know who renews, who paid and who owes you." Text: "Ledgerly runs your subscription billing: plans, invoices, card payments and the revenue behind them." Buttons: "Create account" to `/register`, "See how it works" to `#how-it-works`. Beside it: an invoice from the sample data next to a small MRR line |
| 3 | How it works (`how-it-works`) | The billing cycle, 3.3 |
| 4 | Features (`features`) | Three wide rows of different shapes, each with a real interface fragment. **Subscriptions**: "Pause, resume or cancel, now or at the end of the period. Every change is on the record." **Invoices**: "Numbered, with VAT worked out, ready as a PDF and with a link your customer can pay by card." **Revenue**: "MRR, churn and upcoming renewals, calculated from your real subscriptions." |
| 5 | Teams | "One login for every business you run." Text: "Switch between businesses from the top bar. Owners manage the team; admins run the billing." Show the merchant switcher open |
| 6 | Questions (`questions`) | Accordion. How do customers pay? "By card, on a secure Stripe page they open from the invoice link." Which currencies? "Each business sets its own currency, such as BDT or USD." Is VAT included? "Set your VAT rate once and it is added to each invoice." Do customers need an account? "No. The link opens their invoice directly." |
| 7 | Closing | "Set up your first plan today." Button: "Create account" |
| 8 | Footer | Brand, the section links, Log in, year |

Logged-in visitors may see this page too. Show "Open dashboard" instead of the two account buttons when a session cookie exists. Read the cookie in a small server component inside `<Suspense>`, so the rest of the page can stay static if Next.js allows it.

**Never invent** customer logos, testimonials, user counts, uptime figures, prices or security certifications. Do not mention SSLCommerz, bKash or Nagad. There is no pricing page yet because prices are not decided.

### 3.3 The billing cycle

This is the page's one big animation. It follows a single subscription, "Karim Traders, Pro Monthly, 2,500.00 BDT", through four steps:

1. **Plan chosen.** The plan card, 14-day trial.
2. **Trial ends.** The badge changes from Trialing to Active.
3. **Invoice sent.** The invoice appears: 2,500.00 + 375.00 VAT = 2,875.00 BDT.
4. **Paid.** The badge changes from Open to Paid, and the MRR line rises by 2,500.00.

On screens 1024px and wider: pin the section and drive one GSAP timeline with `ScrollTrigger` (`pin: true`, `scrub: 0.5`, about 200% of the viewport height). The step text is on the left, and the same card changes on the right.

On smaller screens, or with reduced motion: no pinning. Show the four steps stacked, each in its finished state. All four must be real HTML, readable with JavaScript off.

The amounts are fixed sample text, not calculated.

### 3.4 Other motion

- Hero: on load, the invoice slides up 16px and the MRR line draws once, under 0.8s in total. The H1 and its text are visible from the first paint; never start them hidden.
- Sections 4 to 7: use `<Reveal>` once per section, not on every element.
- Hover: colour or border changes in 150ms. No scaling cards.

### 3.5 Metadata

Set a page title and description, and add `opengraph-image.tsx`, `sitemap.ts` and `robots.ts`. Disallow `/pay`, `/payment` and `/invitations` in robots. Check that `src/proxy.ts` lets these files through when logged out.

## 4. Phase 3: polish the app screens

Keep every layout and feature. Improve only:

| Screen | Change |
| --- | --- |
| Login, register, onboarding | Two columns from 1024px: form on the left, one product picture on the right. The brand links to `/`. One column on mobile |
| Top bar | Add the theme toggle |
| Dashboard | KPI cards of equal height with numbers on one baseline. No count-up animation |
| Lists | Row hover, a skeleton that matches the table's shape, and an empty state with the next action |
| Pay page | Amount due and the Pay button visible without scrolling on a phone. The invoice paper follows the theme |
| Dialogs and sheets | Existing CSS animation stays. No GSAP |

Do not use GSAP or Lenis on dashboard pages. People use them all day, and motion there slows them down.

One small bug to fix: `dashboard-view.tsx` shows ", simulated" whenever the merchant is a sandbox, even when the date is real. Show it only when the simulation clock is actually set, as `TopBar` does with `clock.data?.isSimulated`.

## 5. Check before each commit

1. `rm -rf .next && npm run lint && npm run typecheck && npm run test && npm run build`
2. Open the changed pages in a real browser and take screenshots at 375, 768 and 1440px, in light and dark. Look at them and fix what is wrong.
3. No sideways scrolling at 375px.
4. Keyboard only: every link, menu and accordion works and shows its focus ring.
5. With reduced motion on, all content is visible and nothing is pinned.
6. The browser console has no errors on `/`.
7. Lighthouse on `/`, production build, mobile: Performance 90 or more, Accessibility 95 or more.

## 6. Update CLAUDE.md

Replace the "Visual style" line with:

> Visual style: neutral greys, one blue accent (`--primary`), no gradients, no emoji. Colours only from tokens, and every screen must work in light and dark. GSAP (from `@/lib/gsap`) and Lenis are for the home page only. See `UI_REDESIGN.md`.

Add `(marketing)/` to the structure list, and `gsap`, `lenis` and `next-themes` to the stack line.
