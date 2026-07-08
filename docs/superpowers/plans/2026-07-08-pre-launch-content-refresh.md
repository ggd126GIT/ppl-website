# Pre-Launch Content Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the 4 launch-blocking changes from `docs/superpowers/specs/2026-07-08-pre-launch-content-refresh-design.md` ahead of the July 19, 2026 deadline: remove the Referral Program, refresh job posting dates, restyle the FAQ accordion, and add a cookie consent banner.

**Architecture:** No new pages or data models. One route deletion, one data-file edit, one component restyle (behavior preserved), and one new small client component mounted once in the root layout.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Vitest + Testing Library (jsdom environment), existing brand tokens in `tailwind.config.ts` (`brand.purple` `#9352a1`, `brand.purpleLight` `#a945cc`, `brand.orange` `#fd9224`, `brand.gold` `#ffc82b`, `brand.dark` `#232b31`, `bg-brand-gradient`).

## Global Constraints

- Test runner: `npm test` (= `vitest run`, jsdom environment, globals enabled, `@/` alias resolves to repo root — see `vitest.config.ts`).
- Follow existing brand colors/fonts exactly — do not introduce new colors outside `tailwind.config.ts`'s `brand` palette.
- Do not change any behavior/test assumptions not explicitly called out in a task below.
- Every task ends with the full test suite still green (`npm test`) and a clean `npm run build`.
- Commit after each task with a `feat:`/`fix:`/`chore:` prefix matching this repo's existing commit style (see `git log`).

---

### Task 1: Remove Referral Program

**Files:**
- Delete: `app/resources/referral/page.tsx`
- Delete: `app/resources/referral/page.test.tsx`
- Modify: `components/layout/Footer.tsx`
- Modify: `components/layout/Footer.test.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed by later tasks — this is a standalone removal.

- [ ] **Step 1: Delete the referral route and its test**

Run:
```bash
git rm app/resources/referral/page.tsx app/resources/referral/page.test.tsx
```

- [ ] **Step 2: Remove the Footer's referral link**

In `components/layout/Footer.tsx`, remove this block (currently lines 15-17):

```tsx
          <Link href="/resources/referral" className="hover:text-gray-900">
            Referral Program
          </Link>
```

The `<div className="mt-4 flex gap-6">...</div>` block should read:

```tsx
        <div className="mt-4 flex gap-6">
          <Link href="/resources/faq" className="hover:text-gray-900">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-gray-900">
            Contact
          </Link>
        </div>
```

- [ ] **Step 3: Update the Footer test to drop the referral assertion**

In `components/layout/Footer.test.tsx`, remove this whole `it` block (currently lines 17-23):

```tsx
  it("renders a link to the referral program", () => {
    render(<Footer />)
    expect(screen.getByRole("link", { name: /referral/i })).toHaveAttribute(
      "href",
      "/resources/referral"
    )
  })
```

The file's `describe("Footer", ...)` block should contain only the remaining "renders the company name and current year copyright" test.

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: All tests pass. No test references `/resources/referral` or "Referral Program" anywhere (confirm with `grep -ri referral app components` returning no matches).

- [ ] **Step 5: Run a clean build**

Run: `npm run build`
Expected: Clean build, no errors, `/resources/referral` no longer appears in the route list output.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: remove Referral Program page and footer link"
```

---

### Task 2: Refresh job posting dates

**Files:**
- Modify: `data/jobs.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed by later tasks — standalone data edit.

- [ ] **Step 1: Confirm the existing test still describes the required shape**

Read `data/jobs.test.ts` — it asserts `posted` matches `/^\d{4}-\d{2}-\d{2}$/` and that ids are unique and non-empty. No test change is needed; the new dates below satisfy this shape. Run it now to confirm current baseline is green:

Run: `npx vitest run data/jobs.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 2: Update the four jobs' `posted`/`closes` dates**

In `data/jobs.ts`, replace the four objects' `posted`/`closes` fields (leave `id`, `title`, `mode`, `description` untouched) so the file reads:

```ts
export const jobs: Job[] = [
  {
    id: "network-administrator",
    title: "Network Administrator",
    mode: "Hybrid",
    posted: "2026-06-20",
    closes: "2026-07-20",
    description:
      "Build, deploy, and administer current and new network infrastructure (including WAN, LAN, WLAN, and network services such as NLB), and maintain that infrastructure and its security solutions under operational conditions.",
  },
  {
    id: "dba-sql-server-administrator",
    title: "DBA — SQL Server Administrator",
    mode: "Hybrid",
    posted: "2026-06-24",
    closes: "2026-07-24",
    description:
      "Maintain SQL Server infrastructure under operational conditions, build and deploy current and future SQL Server platforms, and provide senior-level operational support for troubleshooting, incident and problem management, reporting, and communication.",
  },
  {
    id: "german-speakers-helpdesk",
    title: "German-Speakers Helpdesk",
    mode: "Hybrid",
    posted: "2026-06-29",
    closes: "2026-07-29",
    description:
      "Maintain a high degree of customer service for all support queries — logging, tracking, and resolving issues, escalating appropriately per defined processes, and updating documentation of calls received and resolutions provided.",
  },
  {
    id: "autosys-administrator",
    title: "AutoSys Administrator",
    mode: "Hybrid",
    posted: "2026-07-03",
    closes: "2026-08-02",
    description:
      "Administer and support scheduling software: review, test, and deploy new software versions, proactively monitor platform performance for capacity planning, and follow up on and resolve platform incidents.",
  },
]
```

- [ ] **Step 3: Run the jobs test again**

Run: `npx vitest run data/jobs.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add data/jobs.ts
git commit -m "chore: refresh job posting dates ahead of launch"
```

---

### Task 3: FAQ accordion visual polish

**Files:**
- Modify: `components/sections/FaqAccordion.tsx`

**Interfaces:**
- Consumes: `FaqItem` from `@/data/faq` (unchanged), `classNames` from `@/lib/format` (unchanged).
- Produces: nothing consumed by later tasks — standalone styling change. `FaqAccordionProps` shape (`{ items: FaqItem[] }`) is unchanged, so `app/resources/faq/page.tsx` needs no edit.

- [ ] **Step 1: Confirm the existing behavioral tests as the safety net**

Read `components/sections/FaqAccordion.test.tsx` (4 tests: renders questions + hides answers by default, shows answer on click, closes previous answer when a different question is clicked, closes on re-click). These tests use `screen.getByText`/`fireEvent.click` on visible text content and check presence/absence of answer text — they do not assert on class names or DOM structure beyond that, so a styling-only change will not break them. Run them now to confirm the baseline is green:

Run: `npx vitest run components/sections/FaqAccordion.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 2: Replace the accordion markup with the card + chevron style**

Replace the full contents of `components/sections/FaqAccordion.tsx` with:

```tsx
"use client"

import { useState } from "react"
import { classNames } from "@/lib/format"
import type { FaqItem } from "@/data/faq"

export interface FaqAccordionProps {
  items: FaqItem[]
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  function toggle(index: number) {
    setOpenIndex((current) => (current === index ? null : index))
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div
            key={item.question}
            className={classNames(
              "rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md",
              isOpen && "border-brand-purple/40"
            )}
          >
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-gray-900"
            >
              {item.question}
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={classNames(
                  "shrink-0 text-brand-purple transition-transform",
                  isOpen && "rotate-180"
                )}
              >
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {isOpen && <p className="px-6 pb-4 text-gray-600">{item.answer}</p>}
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 3: Run the FAQ accordion tests**

Run: `npx vitest run components/sections/FaqAccordion.test.tsx`
Expected: PASS (4 tests) — no changes needed since behavior is preserved.

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: All tests pass.

- [ ] **Step 5: Commit**

```bash
git add components/sections/FaqAccordion.tsx
git commit -m "feat: restyle FAQ accordion as cards with chevron toggle"
```

---

### Task 4: Cookie consent banner

**Files:**
- Create: `components/CookieBanner.tsx`
- Create: `components/CookieBanner.test.tsx`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: nothing new (no props).
- Produces: `CookieBanner` — a zero-prop React component, default export not used (named export `CookieBanner`), mounted once in `app/layout.tsx`.

- [ ] **Step 1: Write the failing test**

Create `components/CookieBanner.test.tsx`:

```tsx
import { describe, it, expect, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { CookieBanner } from "./CookieBanner"

const STORAGE_KEY = "ppl-cookie-consent-accepted"

describe("CookieBanner", () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it("shows the consent message and Accept button when no prior consent is stored", () => {
    render(<CookieBanner />)
    expect(screen.getByText(/cookies/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /accept/i })).toBeInTheDocument()
  })

  it("hides the banner and stores consent when Accept is clicked", () => {
    render(<CookieBanner />)
    fireEvent.click(screen.getByRole("button", { name: /accept/i }))
    expect(screen.queryByRole("button", { name: /accept/i })).not.toBeInTheDocument()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("true")
  })

  it("does not render if consent was already accepted previously", () => {
    window.localStorage.setItem(STORAGE_KEY, "true")
    render(<CookieBanner />)
    expect(screen.queryByRole("button", { name: /accept/i })).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/CookieBanner.test.tsx`
Expected: FAIL with a module-not-found error for `./CookieBanner` (component doesn't exist yet).

- [ ] **Step 3: Write the component**

Create `components/CookieBanner.tsx`:

```tsx
"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "ppl-cookie-consent-accepted"

export function CookieBanner() {
  const [accepted, setAccepted] = useState(true)

  useEffect(() => {
    setAccepted(window.localStorage.getItem(STORAGE_KEY) === "true")
  }, [])

  function handleAccept() {
    window.localStorage.setItem(STORAGE_KEY, "true")
    setAccepted(true)
  }

  if (accepted) {
    return null
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-brand-dark px-6 py-4 text-sm text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <p>
          We use cookies to improve your experience on our site. By continuing to browse, you agree to our
          use of cookies.
        </p>
        <button
          type="button"
          onClick={handleAccept}
          className="inline-flex shrink-0 items-center justify-center rounded bg-brand-gradient px-6 py-2 text-sm font-medium uppercase tracking-wide text-white transition-opacity hover:opacity-90"
        >
          Accept
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run components/CookieBanner.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 5: Mount the banner in the root layout**

In `app/layout.tsx`, add the import and render `<CookieBanner />` once, after `<Footer />`:

```tsx
import type { Metadata } from "next"
import { Work_Sans } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { CookieBanner } from "@/components/CookieBanner"

const workSans = Work_Sans({ subsets: ["latin"], variable: "--font-work-sans" })

export const metadata: Metadata = {
  title: ".ppl Solutions, Inc.",
  description: "Power your business with .ppl",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={workSans.variable}>
      <body className="font-sans">
        <Navbar />
        {children}
        <Footer />
        <CookieBanner />
      </body>
    </html>
  )
}
```

- [ ] **Step 6: Run the full test suite**

Run: `npm test`
Expected: All tests pass.

- [ ] **Step 7: Run a clean build**

Run: `npm run build`
Expected: Clean build, no errors.

- [ ] **Step 8: Commit**

```bash
git add components/CookieBanner.tsx components/CookieBanner.test.tsx app/layout.tsx
git commit -m "feat: add cookie consent banner to root layout"
```

---

## Final verification (after all 4 tasks)

- [ ] **Step 1: Full test suite**

Run: `npm test`
Expected: All tests pass, no failures.

- [ ] **Step 2: Clean production build**

Run: `npm run build`
Expected: Clean build, all remaining routes listed (no `/resources/referral`).

- [ ] **Step 3: Manual smoke test**

Start the dev server (`npm run dev`), then in a browser or via Playwright:
- Visit `/` — cookie banner appears at the bottom; click Accept; reload the page — banner does not reappear.
- Visit `/resources/referral` — confirm 404.
- Visit Footer on any page — confirm no "Referral Program" link, FAQ and Contact links still present.
- Visit `/resources/faq` — confirm cards render with chevron icons, expand/collapse correctly, brand purple border appears on the open card.
- Visit `/careers` — confirm all 4 jobs show with the refreshed 2026 dates.

- [ ] **Step 4: Whole-change review**

Run `superpowers:requesting-code-review` against the diff covering all 4 tasks before considering Phase 1 done.
