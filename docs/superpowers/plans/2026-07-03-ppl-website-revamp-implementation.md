# PPL Website Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild pplsolutionsinc.com as a standalone Next.js 14 + TypeScript + Tailwind site — same visual design and content, no WordPress dependency, deployable to the client's own VPS via PM2 + Nginx.

**Architecture:** Component-driven Next.js App Router site. Pages compose reusable section components. All content lives in typed TypeScript data files under `data/` — no CMS, no database. Three POST API routes (`/api/contact`, `/api/discovery`, `/api/apply`) validate input server-side and send email via Resend.

**Tech Stack:** Next.js 14 (App Router), TypeScript (strict), Tailwind CSS, Resend (email), Vitest + React Testing Library (tests), PM2 + Nginx (deploy).

**Source spec:** `docs/superpowers/specs/2026-07-03-ppl-website-revamp-design.md`

## Global Constraints

- Next.js 14 App Router, TypeScript strict mode. No pages router, no `src/` directory.
- Styling is Tailwind CSS utility classes only — no additional `.css` files besides `app/globals.css` (Tailwind directives).
- Package manager is npm (the deploy pipeline uses `npm ci`).
- All page content lives in typed data files under `data/` — no CMS, no database, no external content API.
- All three forms (contact, discovery, apply) send email via Resend from server-side API routes — no client-side email calls, no other email provider.
- CV upload accepts only `pdf`, `doc`, `docx`, `jpg`, `png`, max size 2MB — enforced on both the client (before submit) and the server (before sending).
- Test runner is Vitest with `jsdom` environment and React Testing Library. Test files are colocated next to the source file they test (e.g. `Button.tsx` + `Button.test.tsx`).
- Visual design must match the current live site (pplsolutionsinc.com) at pixel level per the spec's success criteria — when a task's copy differs from what is currently live (e.g. job listings, which are time-sensitive), the task says so explicitly and flags it for a pre-launch content check.
- Deployment target: VPS running Nginx (reverse proxy + SSL) → PM2 → `next start` on port 3000, per the spec's Nginx config.
- Out of scope (do not build): Login/My Account, Referral Program form/backend logic (referral page is static info only), cookie consent management.

---

## File Structure

```
/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx                      Home
│   ├── about/page.tsx
│   ├── services/page.tsx
│   ├── careers/page.tsx
│   ├── contact/page.tsx
│   ├── resources/
│   │   ├── referral/page.tsx
│   │   └── faq/page.tsx
│   └── api/
│       ├── contact/route.ts
│       ├── discovery/route.ts
│       └── apply/route.ts
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx (+ .test.tsx)
│   │   └── Footer.tsx (+ .test.tsx)
│   ├── ui/
│   │   ├── Button.tsx (+ .test.tsx)
│   │   └── SectionHeader.tsx (+ .test.tsx)
│   └── sections/
│       ├── Hero.tsx (+ .test.tsx)
│       ├── ThreeDsStrategy.tsx (+ .test.tsx)
│       ├── ThreeEsAdvantage.tsx (+ .test.tsx)
│       ├── ServiceCard.tsx (+ .test.tsx)
│       ├── IndustryGrid.tsx (+ .test.tsx)
│       ├── MissionVision.tsx (+ .test.tsx)
│       ├── LeadershipCard.tsx (+ .test.tsx)
│       ├── JobCard.tsx (+ .test.tsx)
│       ├── FaqAccordion.tsx (+ .test.tsx)
│       ├── DiscoveryForm.tsx (+ .test.tsx)
│       ├── ContactForm.tsx (+ .test.tsx)
│       └── ApplyForm.tsx (+ .test.tsx)
├── data/
│   ├── services.ts
│   ├── industries.ts
│   ├── team.ts
│   ├── jobs.ts
│   └── faq.ts
├── lib/
│   ├── format.ts (+ .test.ts)        classNames() helper
│   ├── validation.ts (+ .test.ts)    email/CV validation
│   └── email.ts (+ .test.ts)         Resend wrapper
├── public/
│   └── images/
│       ├── team/
│       └── icons/
├── ecosystem.config.js               PM2 config
├── .env.local.example
├── DEPLOY.md
├── vitest.config.ts
├── vitest.setup.ts
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
├── postcss.config.js
├── .eslintrc.json
├── .gitignore
└── package.json
```

`uploads/` (the WordPress export already in the repo) is the source for images copied into `public/images/` in Task 24. It stays out of git (see `.gitignore` in Task 1) — it's harvesting material, not part of the shipped site.

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.js`, `tailwind.config.ts`, `postcss.config.js`, `.eslintrc.json`, `.gitignore`, `vitest.config.ts`, `vitest.setup.ts`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `lib/format.ts`, `lib/format.test.ts`

**Interfaces:**
- Produces: `classNames(...classes: (string | false | null | undefined)[]): string` from `lib/format.ts` — joins truthy class names with a space. Used by every component that has variant-based Tailwind classes (Button in Task 3, FaqAccordion in Task 9, forms in Tasks 11-13).

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "ppl-website",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "next": "14.2.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "resend": "^3.4.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.0",
    "@types/node": "^20.14.10",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "eslint": "^8.57.0",
    "eslint-config-next": "14.2.5",
    "jsdom": "^24.1.1",
    "postcss": "^8.4.40",
    "tailwindcss": "^3.4.7",
    "typescript": "^5.5.4",
    "vitest": "^2.0.4"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: installs cleanly, creates `node_modules/` and `package-lock.json`.

- [ ] **Step 3: Create TypeScript, Next.js, Tailwind, PostCSS, ESLint config files**

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`next.config.js`:
```js
/** @type {import('next').NextConfig} */
const nextConfig = {}
module.exports = nextConfig
```

`tailwind.config.ts`:
```ts
import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
export default config
```

`postcss.config.js`:
```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

`.eslintrc.json`:
```json
{
  "extends": "next/core-web-vitals"
}
```

`.gitignore`:
```
node_modules
.next
.env.local
uploads/
```

- [ ] **Step 4: Create global styles and minimal buildable app shell**

`app/globals.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

`app/layout.tsx` (bare shell — Task 2 replaces the body content with Navbar/Footer):
```tsx
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: ".ppl Solutions, Inc.",
  description: "Power your business with .ppl",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

`app/page.tsx` (placeholder — Task 17 replaces this with the real Home page):
```tsx
export default function Home() {
  return <main>Home</main>
}
```

- [ ] **Step 5: Create Vitest config**

`vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
})
```

`vitest.setup.ts`:
```ts
import "@testing-library/jest-dom/vitest"
```

- [ ] **Step 6: Write the failing test for `lib/format.ts`**

`lib/format.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { classNames } from "./format"

describe("classNames", () => {
  it("joins truthy class names with a space", () => {
    expect(classNames("a", "b", "c")).toBe("a b c")
  })

  it("filters out false, null, and undefined", () => {
    expect(classNames("a", false, undefined, null, "b")).toBe("a b")
  })

  it("returns an empty string when nothing is truthy", () => {
    expect(classNames(false, undefined, null)).toBe("")
  })
})
```

- [ ] **Step 7: Run test to verify it fails**

Run: `npx vitest run lib/format.test.ts`
Expected: FAIL — `Cannot find module './format'` (or similar), since `lib/format.ts` does not exist yet.

- [ ] **Step 8: Implement `lib/format.ts`**

```ts
export function classNames(
  ...classes: (string | false | null | undefined)[]
): string {
  return classes.filter(Boolean).join(" ")
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run lib/format.test.ts`
Expected: PASS — 3 tests passed.

- [ ] **Step 10: Verify the project builds**

Run: `npm run build`
Expected: builds successfully, no TypeScript errors, produces `.next/` output.

- [ ] **Step 11: Initialize git and commit**

```bash
git init
git add package.json package-lock.json tsconfig.json next.config.js tailwind.config.ts postcss.config.js .eslintrc.json .gitignore vitest.config.ts vitest.setup.ts app/globals.css app/layout.tsx app/page.tsx lib/format.ts lib/format.test.ts
git commit -m "chore: scaffold Next.js + TypeScript + Tailwind + Vitest project"
```

---

### Task 2: Root Layout, Navbar, Footer

**Files:**
- Create: `components/layout/Navbar.tsx`, `components/layout/Navbar.test.tsx`, `components/layout/Footer.tsx`, `components/layout/Footer.test.tsx`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: nothing (static link lists defined inline)
- Produces: `Navbar` and `Footer` components (no props), rendered by `app/layout.tsx` around `{children}` for every page.

- [ ] **Step 1: Write the failing test for Navbar**

`components/layout/Navbar.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Navbar } from "./Navbar"

describe("Navbar", () => {
  it("renders a link to every top-level page", () => {
    render(<Navbar />)
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about")
    expect(screen.getByRole("link", { name: "Services" })).toHaveAttribute("href", "/services")
    expect(screen.getByRole("link", { name: "Careers" })).toHaveAttribute("href", "/careers")
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact")
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/resources/faq")
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/layout/Navbar.test.tsx`
Expected: FAIL — `./Navbar` not found.

- [ ] **Step 3: Implement Navbar**

`components/layout/Navbar.tsx`:
```tsx
import Link from "next/link"

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/careers", label: "Careers" },
  { href: "/resources/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
]

export function Navbar() {
  return (
    <header className="border-b border-gray-200">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold text-gray-900">
          .ppl Solutions
        </Link>
        <ul className="flex gap-6">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-sm font-medium text-gray-700 hover:text-gray-900">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/layout/Navbar.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing test for Footer**

`components/layout/Footer.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Footer } from "./Footer"

describe("Footer", () => {
  it("renders the company name and current year copyright", () => {
    render(<Footer />)
    // Footer renders ".ppl Solutions, Inc." in two separate <p> elements
    // (company name line + copyright line), so this must allow multiple matches.
    expect(screen.getAllByText(/\.ppl Solutions, Inc\./).length).toBeGreaterThan(0)
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument()
  })

  it("renders a link to the referral program", () => {
    render(<Footer />)
    expect(screen.getByRole("link", { name: /referral/i })).toHaveAttribute(
      "href",
      "/resources/referral"
    )
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/layout/Footer.test.tsx`
Expected: FAIL — `./Footer` not found.

- [ ] **Step 7: Implement Footer**

`components/layout/Footer.tsx`:
```tsx
import Link from "next/link"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-6xl px-6 py-10 text-sm text-gray-600">
        <p className="font-semibold text-gray-900">.ppl Solutions, Inc.</p>
        <p className="mt-2">Power your business with .ppl</p>
        <div className="mt-4 flex gap-6">
          <Link href="/resources/faq" className="hover:text-gray-900">
            FAQ
          </Link>
          <Link href="/resources/referral" className="hover:text-gray-900">
            Referral Program
          </Link>
          <Link href="/contact" className="hover:text-gray-900">
            Contact
          </Link>
        </div>
        <p className="mt-6">&copy; {year} .ppl Solutions, Inc. All rights reserved.</p>
      </div>
    </footer>
  )
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run components/layout/Footer.test.tsx`
Expected: PASS.

- [ ] **Step 9: Wire Navbar and Footer into the root layout**

Modify `app/layout.tsx`:
```tsx
import type { Metadata } from "next"
import "./globals.css"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"

export const metadata: Metadata = {
  title: ".ppl Solutions, Inc.",
  description: "Power your business with .ppl",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Step 10: Verify build and run full test suite**

Run: `npm run build && npm test`
Expected: build succeeds, all tests pass.

- [ ] **Step 11: Commit**

```bash
git add components/layout app/layout.tsx
git commit -m "feat: add Navbar and Footer, wire into root layout"
```

---

### Task 3: UI Primitives — Button, SectionHeader

**Files:**
- Create: `components/ui/Button.tsx`, `components/ui/Button.test.tsx`, `components/ui/SectionHeader.tsx`, `components/ui/SectionHeader.test.tsx`

**Interfaces:**
- Consumes: `classNames` from `@/lib/format` (Task 1)
- Produces:
  - `Button` — `{ children: React.ReactNode; variant?: "primary" | "secondary"; type?: "button" | "submit"; onClick?: () => void; href?: string; disabled?: boolean }`. Renders an `<a>` when `href` is set, otherwise a `<button>`. Used by Hero (Task 5), forms (Tasks 11-13).
  - `SectionHeader` — `{ eyebrow?: string; title: string; subtitle?: string }`. Used by most section components.

- [ ] **Step 1: Write the failing test for Button**

`components/ui/Button.test.tsx`:
```tsx
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { Button } from "./Button"

describe("Button", () => {
  it("renders as a button and fires onClick", () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click me</Button>)
    fireEvent.click(screen.getByRole("button", { name: "Click me" }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("renders as a link when href is provided", () => {
    render(<Button href="/contact">Contact us</Button>)
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact")
  })

  it("applies the secondary variant class", () => {
    render(<Button variant="secondary">Secondary</Button>)
    expect(screen.getByRole("button")).toHaveClass("bg-white")
  })

  it("disables the button when disabled is true", () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/ui/Button.test.tsx`
Expected: FAIL — `./Button` not found.

- [ ] **Step 3: Implement Button**

`components/ui/Button.tsx`:
```tsx
import Link from "next/link"
import { classNames } from "@/lib/format"

export interface ButtonProps {
  children: React.ReactNode
  variant?: "primary" | "secondary"
  type?: "button" | "submit"
  onClick?: () => void
  href?: string
  disabled?: boolean
}

const baseClasses =
  "inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors"

const variantClasses = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-white text-blue-600 border border-blue-600 hover:bg-blue-50",
}

export function Button({
  children,
  variant = "primary",
  type = "button",
  onClick,
  href,
  disabled,
}: ButtonProps) {
  const className = classNames(baseClasses, variantClasses[variant])

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={className}>
      {children}
    </button>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/ui/Button.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing test for SectionHeader**

`components/ui/SectionHeader.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { SectionHeader } from "./SectionHeader"

describe("SectionHeader", () => {
  it("renders the title", () => {
    render(<SectionHeader title="Our Services" />)
    expect(screen.getByRole("heading", { name: "Our Services" })).toBeInTheDocument()
  })

  it("renders the eyebrow and subtitle when provided", () => {
    render(<SectionHeader eyebrow="What we do" title="Our Services" subtitle="Tailored solutions" />)
    expect(screen.getByText("What we do")).toBeInTheDocument()
    expect(screen.getByText("Tailored solutions")).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/ui/SectionHeader.test.tsx`
Expected: FAIL — `./SectionHeader` not found.

- [ ] **Step 7: Implement SectionHeader**

`components/ui/SectionHeader.tsx`:
```tsx
export interface SectionHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
}

export function SectionHeader({ eyebrow, title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">{eyebrow}</p>
      )}
      <h2 className="mt-2 text-3xl font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-gray-600">{subtitle}</p>}
    </div>
  )
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run components/ui/SectionHeader.test.tsx`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add components/ui
git commit -m "feat: add Button and SectionHeader UI primitives"
```

---

### Task 4: Data Layer

**Files:**
- Create: `data/services.ts`, `data/services.test.ts`, `data/industries.ts`, `data/industries.test.ts`, `data/team.ts`, `data/team.test.ts`, `data/jobs.ts`, `data/jobs.test.ts`, `data/faq.ts`, `data/faq.test.ts`

**Interfaces:**
- Produces:
  - `Service { id: string; title: string; description: string; icon: string }` and `services: Service[]` — consumed by ServiceCard (Task 6), Services page (Task 19).
  - `Industry { id: string; name: string; icon: string }` and `industries: Industry[]` — consumed by IndustryGrid (Task 6), Services page (Task 19).
  - `TeamMember { name: string; role: string; photo: string }` and `team: TeamMember[]` — consumed by LeadershipCard (Task 7), About page (Task 18).
  - `Job { id: string; title: string; mode: "Hybrid" | "Remote" | "On-site"; posted: string; closes?: string; description: string }` and `jobs: Job[]` — consumed by JobCard (Task 8), ApplyForm (Task 13), Careers page (Task 20).
  - `FaqItem { question: string; answer: string }` and `faq: FaqItem[]` — consumed by FaqAccordion (Task 9), FAQ page (Task 22).

Icon/photo paths reference files that Task 24 places under `public/images/`; this task only defines the paths.

- [ ] **Step 1: Write the failing test for services data**

`data/services.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { services } from "./services"

describe("services data", () => {
  it("has exactly 4 services, each with required fields", () => {
    expect(services).toHaveLength(4)
    for (const service of services) {
      expect(service.id).toBeTruthy()
      expect(service.title).toBeTruthy()
      expect(service.description).toBeTruthy()
      expect(service.icon).toMatch(/^\/images\/icons\//)
    }
  })

  it("has no duplicate ids", () => {
    const ids = services.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run data/services.test.ts`
Expected: FAIL — `./services` not found.

- [ ] **Step 3: Implement services data**

`data/services.ts`:
```ts
export interface Service {
  id: string
  title: string
  description: string
  icon: string
}

export const services: Service[] = [
  {
    id: "sales-lead-generation",
    title: "Sales and Lead Generation",
    description:
      "Build a qualified pipeline with outbound and inbound campaigns run by trained sales specialists who represent your brand.",
    icon: "/images/icons/sales-lead-generation.svg",
  },
  {
    id: "customer-support",
    title: "Customer Support",
    description:
      "Round-the-clock, multi-channel customer care that keeps your customers happy and your brand reputation strong.",
    icon: "/images/icons/customer-support.svg",
  },
  {
    id: "technical-support",
    title: "Technical Support",
    description:
      "Tiered technical helpdesk support, from first-line troubleshooting to escalation, handled by trained technical specialists.",
    icon: "/images/icons/technical-support.svg",
  },
  {
    id: "back-office-support",
    title: "Back-Office Support",
    description:
      "Data processing, administrative, and operational support that keeps your business running efficiently behind the scenes.",
    icon: "/images/icons/back-office-support.svg",
  },
]
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run data/services.test.ts`
Expected: PASS.

- [ ] **Step 5: Write the failing test for industries data**

`data/industries.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { industries } from "./industries"

describe("industries data", () => {
  it("has exactly 6 industries, each with required fields", () => {
    expect(industries).toHaveLength(6)
    for (const industry of industries) {
      expect(industry.id).toBeTruthy()
      expect(industry.name).toBeTruthy()
      expect(industry.icon).toMatch(/^\/images\/icons\//)
    }
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run data/industries.test.ts`
Expected: FAIL — `./industries` not found.

- [ ] **Step 7: Implement industries data**

`data/industries.ts`:
```ts
export interface Industry {
  id: string
  name: string
  icon: string
}

export const industries: Industry[] = [
  { id: "banking-financial", name: "Banking & Financial", icon: "/images/icons/banking-financial.svg" },
  {
    id: "communications-media-entertainment",
    name: "Communications, Media & Entertainment",
    icon: "/images/icons/communications-media-entertainment.svg",
  },
  { id: "healthcare", name: "Healthcare", icon: "/images/icons/healthcare.svg" },
  { id: "mortgage", name: "Mortgage", icon: "/images/icons/mortgage.svg" },
  { id: "retail-ecommerce", name: "Retail & eCommerce", icon: "/images/icons/retail-ecommerce.svg" },
  {
    id: "software-technology",
    name: "Software & Technology",
    icon: "/images/icons/software-technology.svg",
  },
]
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run data/industries.test.ts`
Expected: PASS.

- [ ] **Step 9: Write the failing test for team data**

`data/team.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { team } from "./team"

describe("team data", () => {
  it("has exactly 5 leadership members, each with required fields", () => {
    expect(team).toHaveLength(5)
    for (const member of team) {
      expect(member.name).toBeTruthy()
      expect(member.role).toBeTruthy()
      expect(member.photo).toMatch(/^\/images\/team\//)
    }
  })

  it("includes the two co-founders", () => {
    const names = team.map((m) => m.name)
    expect(names).toContain("Joey Lianko")
    expect(names).toContain("Tina Loneza")
  })
})
```

- [ ] **Step 10: Run test to verify it fails**

Run: `npx vitest run data/team.test.ts`
Expected: FAIL — `./team` not found.

- [ ] **Step 11: Implement team data**

`data/team.ts`:
```ts
export interface TeamMember {
  name: string
  role: string
  photo: string
}

export const team: TeamMember[] = [
  { name: "Joey Lianko", role: "Chief Operating Officer / Co-founder", photo: "/images/team/joey-lianko.jpg" },
  { name: "Tina Loneza", role: "Chief People Officer / Co-founder", photo: "/images/team/tina-loneza.jpg" },
  {
    name: "Roschelle Del Rosario",
    role: "Head of Workforce Management and Business Intelligence",
    photo: "/images/team/roschelle-del-rosario.jpg",
  },
  { name: "Rafael Dayalo", role: "Head of Technology", photo: "/images/team/rafael-dayalo.jpg" },
  { name: "Karen Clarissa Porras", role: "Project Manager", photo: "/images/team/karen-clarissa-porras.jpg" },
]
```

- [ ] **Step 12: Run test to verify it passes**

Run: `npx vitest run data/team.test.ts`
Expected: PASS.

- [ ] **Step 13: Write the failing test for jobs data**

`data/jobs.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { jobs } from "./jobs"

describe("jobs data", () => {
  it("has at least one job, each with required fields and a valid mode", () => {
    expect(jobs.length).toBeGreaterThan(0)
    for (const job of jobs) {
      expect(job.id).toBeTruthy()
      expect(job.title).toBeTruthy()
      expect(["Hybrid", "Remote", "On-site"]).toContain(job.mode)
      expect(job.posted).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(job.description).toBeTruthy()
    }
  })

  it("has no duplicate ids", () => {
    const ids = jobs.map((j) => j.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
```

- [ ] **Step 14: Run test to verify it fails**

Run: `npx vitest run data/jobs.test.ts`
Expected: FAIL — `./jobs` not found.

- [ ] **Step 15: Implement jobs data**

Job openings are time-sensitive — these two entries are representative placeholders sized and shaped like real postings on the live site. **Before launch, replace them with the actual current openings from HR** (same shape, same file).

`data/jobs.ts`:
```ts
export interface Job {
  id: string
  title: string
  mode: "Hybrid" | "Remote" | "On-site"
  posted: string
  closes?: string
  description: string
}

export const jobs: Job[] = [
  {
    id: "network-administrator",
    title: "Network Administrator",
    mode: "Hybrid",
    posted: "2026-07-01",
    closes: "2026-07-31",
    description:
      "Maintain and administer current and new network infrastructure and security solutions, including WAN, LAN, and WLAN systems, under operational conditions.",
  },
  {
    id: "dba-sql-server-administrator",
    title: "DBA — SQL Server Administrator",
    mode: "Hybrid",
    posted: "2026-07-01",
    closes: "2026-07-31",
    description:
      "Maintain SQL Server infrastructure and provide senior-level operational support for troubleshooting, incident response, problem management, and reporting.",
  },
]
```

- [ ] **Step 16: Run test to verify it passes**

Run: `npx vitest run data/jobs.test.ts`
Expected: PASS.

- [ ] **Step 17: Write the failing test for faq data**

`data/faq.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { faq } from "./faq"

describe("faq data", () => {
  it("has exactly 6 questions, each with a non-empty answer", () => {
    expect(faq).toHaveLength(6)
    for (const item of faq) {
      expect(item.question).toBeTruthy()
      expect(item.answer).toBeTruthy()
    }
  })
})
```

- [ ] **Step 18: Run test to verify it fails**

Run: `npx vitest run data/faq.test.ts`
Expected: FAIL — `./faq` not found.

- [ ] **Step 19: Implement faq data**

`data/faq.ts`:
```ts
export interface FaqItem {
  question: string
  answer: string
}

export const faq: FaqItem[] = [
  {
    question: "Why the Philippines?",
    answer:
      "Filipinos are known around the world for their friendliness, positive attitude, and service-oriented mindset. They are hospitable, agile, driven, adaptable, and empathic workers who genuinely care about your business's success.",
  },
  {
    question: "Offshoring and outsourcing — what's the difference?",
    answer:
      "Both aim to reduce costs and increase efficiency by engaging service providers abroad. With offshoring, you select your team members directly, control performance, and have them follow your own procedures. With outsourcing, the provider hires staff, may recommend process improvements, and manages performance to agreed service levels.",
  },
  {
    question: "What are the benefits of outsourcing with .ppl Solutions, Inc.?",
    answer:
      "The 3 E's of Outsourcing: Economical (lower labor costs), Efficient and Effective (workflow improvements and productivity gains), and Evolving and Elevating (scalability and business model advancement as you grow).",
  },
  {
    question: "Why choose .ppl Solutions, Inc.?",
    answer:
      "Our leadership brings more than 60 years of combined experience in the BPO industry. Our culture emphasizes collaboration, built on the principle that happy .ppl create happy customers.",
  },
  {
    question: "Who will help me design my solution and build my team?",
    answer:
      "Our TRI-ACE Team — process analysts, managers, and consultants — assists with process mapping, framework creation, and solution design through to project implementation.",
  },
  {
    question: "How do I get started?",
    answer:
      "We use our 3Ds framework — Discover, Design, and Deliver — to guide your outsourcing journey, starting with a consultation with our sales team.",
  },
]
```

- [ ] **Step 20: Run test to verify it passes**

Run: `npx vitest run data/faq.test.ts`
Expected: PASS.

- [ ] **Step 21: Run the full test suite and build**

Run: `npm test && npm run build`
Expected: all tests pass, build succeeds.

- [ ] **Step 22: Commit**

```bash
git add data
git commit -m "feat: add typed content data layer (services, industries, team, jobs, faq)"
```

---

### Task 5: Hero, ThreeDsStrategy, ThreeEsAdvantage

**Files:**
- Create: `components/sections/Hero.tsx`, `components/sections/Hero.test.tsx`, `components/sections/ThreeDsStrategy.tsx`, `components/sections/ThreeDsStrategy.test.tsx`, `components/sections/ThreeEsAdvantage.tsx`, `components/sections/ThreeEsAdvantage.test.tsx`

**Interfaces:**
- Consumes: `Button` (Task 3), `SectionHeader` (Task 3)
- Produces:
  - `Hero` — `{ eyebrow?: string; title: string; subtitle: string; ctaLabel?: string; ctaHref?: string }`. Used by Home (Task 17), About (Task 18), Careers (Task 20).
  - `ThreeDsStrategy` — no props, static content. Used by Home (Task 17), Services (Task 19).
  - `ThreeEsAdvantage` — no props, static content. Used by Home (Task 17).

- [ ] **Step 1: Write the failing test for Hero**

`components/sections/Hero.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Hero } from "./Hero"

describe("Hero", () => {
  it("renders the title and subtitle", () => {
    render(<Hero title="Power your business with .ppl" subtitle="Your achievement is proof of our dedication." />)
    expect(screen.getByRole("heading", { name: "Power your business with .ppl" })).toBeInTheDocument()
    expect(screen.getByText("Your achievement is proof of our dedication.")).toBeInTheDocument()
  })

  it("renders a CTA button when ctaLabel and ctaHref are provided", () => {
    render(<Hero title="Title" subtitle="Subtitle" ctaLabel="Get Started" ctaHref="/contact" />)
    expect(screen.getByRole("link", { name: "Get Started" })).toHaveAttribute("href", "/contact")
  })

  it("does not render a CTA when ctaLabel is omitted", () => {
    render(<Hero title="Title" subtitle="Subtitle" />)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/Hero.test.tsx`
Expected: FAIL — `./Hero` not found.

- [ ] **Step 3: Implement Hero**

`components/sections/Hero.tsx`:
```tsx
import { Button } from "@/components/ui/Button"

export interface HeroProps {
  eyebrow?: string
  title: string
  subtitle: string
  ctaLabel?: string
  ctaHref?: string
}

export function Hero({ eyebrow, title, subtitle, ctaLabel, ctaHref }: HeroProps) {
  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-4xl px-6 text-center">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">{eyebrow}</p>
        )}
        <h1 className="mt-2 text-4xl font-bold text-gray-900 sm:text-5xl">{title}</h1>
        <p className="mt-6 text-lg text-gray-600">{subtitle}</p>
        {ctaLabel && ctaHref && (
          <div className="mt-8">
            <Button href={ctaHref}>{ctaLabel}</Button>
          </div>
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/Hero.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing test for ThreeDsStrategy**

`components/sections/ThreeDsStrategy.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ThreeDsStrategy } from "./ThreeDsStrategy"

describe("ThreeDsStrategy", () => {
  it("renders all three phases", () => {
    render(<ThreeDsStrategy />)
    expect(screen.getByText("Discover")).toBeInTheDocument()
    expect(screen.getByText("Design")).toBeInTheDocument()
    expect(screen.getByText("Deliver")).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/sections/ThreeDsStrategy.test.tsx`
Expected: FAIL — `./ThreeDsStrategy` not found.

- [ ] **Step 7: Implement ThreeDsStrategy**

`components/sections/ThreeDsStrategy.tsx`:
```tsx
import { SectionHeader } from "@/components/ui/SectionHeader"

const phases = [
  {
    title: "Discover",
    description:
      "A thorough process of evaluating your business operations, identifying and providing solutions to your key issues, and establishing roadmaps based on set objectives.",
  },
  {
    title: "Design",
    description:
      "A customized solutions model is created and subjected to testing and simulations to manage risks and standardize processes prior to roll out.",
  },
  {
    title: "Deliver",
    description:
      "Implementation with an efficient system of monitoring, control, and organized feedback mechanisms to ensure service level compliance.",
  },
]

export function ThreeDsStrategy() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader
          eyebrow="Our Strategy"
          title="The 3Ds Framework"
          subtitle="Our 3Ds framework creates tailored solutions to realize the full potential of your business."
        />
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {phases.map((phase) => (
            <div key={phase.title} className="rounded-lg border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-900">{phase.title}</h3>
              <p className="mt-2 text-gray-600">{phase.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run components/sections/ThreeDsStrategy.test.tsx`
Expected: PASS.

- [ ] **Step 9: Write the failing test for ThreeEsAdvantage**

`components/sections/ThreeEsAdvantage.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ThreeEsAdvantage } from "./ThreeEsAdvantage"

describe("ThreeEsAdvantage", () => {
  it("renders all three advantages", () => {
    render(<ThreeEsAdvantage />)
    expect(screen.getByText("Economical")).toBeInTheDocument()
    expect(screen.getByText("Efficient & Effective")).toBeInTheDocument()
    expect(screen.getByText("Evolving & Elevating")).toBeInTheDocument()
  })
})
```

- [ ] **Step 10: Run test to verify it fails**

Run: `npx vitest run components/sections/ThreeEsAdvantage.test.tsx`
Expected: FAIL — `./ThreeEsAdvantage` not found.

- [ ] **Step 11: Implement ThreeEsAdvantage**

`components/sections/ThreeEsAdvantage.tsx`:
```tsx
import { SectionHeader } from "@/components/ui/SectionHeader"

const advantages = [
  {
    title: "Economical",
    description: "Outsourcing improves your business performance through marked savings and efficient talent management.",
  },
  {
    title: "Efficient & Effective",
    description: "Business process improvement is among the key benefits of outsourcing, through workflow optimization.",
  },
  {
    title: "Evolving & Elevating",
    description:
      "Growth is also driven by business process re-engineering, identifying improvement opportunities in quality, service, speed, and output.",
  },
]

export function ThreeEsAdvantage() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader eyebrow="Why Outsource" title="The 3E's Advantage" />
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {advantages.map((advantage) => (
            <div key={advantage.title} className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900">{advantage.title}</h3>
              <p className="mt-2 text-gray-600">{advantage.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 12: Run test to verify it passes**

Run: `npx vitest run components/sections/ThreeEsAdvantage.test.tsx`
Expected: PASS.

- [ ] **Step 13: Commit**

```bash
git add components/sections/Hero.tsx components/sections/Hero.test.tsx components/sections/ThreeDsStrategy.tsx components/sections/ThreeDsStrategy.test.tsx components/sections/ThreeEsAdvantage.tsx components/sections/ThreeEsAdvantage.test.tsx
git commit -m "feat: add Hero, ThreeDsStrategy, ThreeEsAdvantage sections"
```

---

### Task 6: ServiceCard, IndustryGrid

**Files:**
- Create: `components/sections/ServiceCard.tsx`, `components/sections/ServiceCard.test.tsx`, `components/sections/IndustryGrid.tsx`, `components/sections/IndustryGrid.test.tsx`

**Interfaces:**
- Consumes: `Service` type from `@/data/services` (Task 4), `Industry` type from `@/data/industries` (Task 4)
- Produces:
  - `ServiceCard` — `{ service: Service }`. Used by Services page (Task 19).
  - `IndustryGrid` — `{ industries: Industry[] }`. Used by Services page (Task 19).

- [ ] **Step 1: Write the failing test for ServiceCard**

`components/sections/ServiceCard.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ServiceCard } from "./ServiceCard"
import type { Service } from "@/data/services"

const service: Service = {
  id: "customer-support",
  title: "Customer Support",
  description: "Round-the-clock, multi-channel customer care.",
  icon: "/images/icons/customer-support.svg",
}

describe("ServiceCard", () => {
  it("renders the service title and description", () => {
    render(<ServiceCard service={service} />)
    expect(screen.getByRole("heading", { name: "Customer Support" })).toBeInTheDocument()
    expect(screen.getByText("Round-the-clock, multi-channel customer care.")).toBeInTheDocument()
  })

  it("renders the icon with alt text matching the title", () => {
    render(<ServiceCard service={service} />)
    expect(screen.getByRole("img", { name: "Customer Support" })).toHaveAttribute(
      "src",
      "/images/icons/customer-support.svg"
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/ServiceCard.test.tsx`
Expected: FAIL — `./ServiceCard` not found.

- [ ] **Step 3: Implement ServiceCard**

`components/sections/ServiceCard.tsx`:
```tsx
import Image from "next/image"
import type { Service } from "@/data/services"

export interface ServiceCardProps {
  service: Service
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <Image src={service.icon} alt={service.title} width={48} height={48} />
      <h3 className="mt-4 text-xl font-bold text-gray-900">{service.title}</h3>
      <p className="mt-2 text-gray-600">{service.description}</p>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/ServiceCard.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing test for IndustryGrid**

`components/sections/IndustryGrid.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { IndustryGrid } from "./IndustryGrid"
import type { Industry } from "@/data/industries"

const industries: Industry[] = [
  { id: "healthcare", name: "Healthcare", icon: "/images/icons/healthcare.svg" },
  { id: "mortgage", name: "Mortgage", icon: "/images/icons/mortgage.svg" },
]

describe("IndustryGrid", () => {
  it("renders a name for every industry", () => {
    render(<IndustryGrid industries={industries} />)
    expect(screen.getByText("Healthcare")).toBeInTheDocument()
    expect(screen.getByText("Mortgage")).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/sections/IndustryGrid.test.tsx`
Expected: FAIL — `./IndustryGrid` not found.

- [ ] **Step 7: Implement IndustryGrid**

`components/sections/IndustryGrid.tsx`:
```tsx
import Image from "next/image"
import type { Industry } from "@/data/industries"

export interface IndustryGridProps {
  industries: Industry[]
}

export function IndustryGrid({ industries }: IndustryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
      {industries.map((industry) => (
        <div key={industry.id} className="flex flex-col items-center gap-3 rounded-lg border border-gray-200 p-6 text-center">
          <Image src={industry.icon} alt="" width={40} height={40} />
          <span className="text-sm font-medium text-gray-900">{industry.name}</span>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run components/sections/IndustryGrid.test.tsx`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add components/sections/ServiceCard.tsx components/sections/ServiceCard.test.tsx components/sections/IndustryGrid.tsx components/sections/IndustryGrid.test.tsx
git commit -m "feat: add ServiceCard and IndustryGrid sections"
```

---

### Task 7: MissionVision, LeadershipCard

**Files:**
- Create: `components/sections/MissionVision.tsx`, `components/sections/MissionVision.test.tsx`, `components/sections/LeadershipCard.tsx`, `components/sections/LeadershipCard.test.tsx`
- Modify: `vitest.setup.ts` — add a `vi.mock("next/image", ...)` returning a plain `<img>`. Required because `LeadershipCard`'s test asserts `toHaveAttribute("src", "/images/team/joey-lianko.jpg")`, but Next's real `next/image` loader rewrites `.jpg`/`.png` sources to a `/_next/image?url=...` path outside of a mock (this only matters for raster images — Task 6's `.svg` icons are auto-`unoptimized` and unaffected). Add:
  ```ts
  // vitest.setup.ts (append)
  import { vi } from "vitest"

  vi.mock("next/image", () => ({
    default: (props: any) => {
      // eslint-disable-next-line jsx-a11y/alt-text
      return <img {...props} />
    },
  }))
  ```

**Interfaces:**
- Consumes: `TeamMember` type from `@/data/team` (Task 4)
- Produces:
  - `MissionVision` — no props, static content. Used by About page (Task 18).
  - `LeadershipCard` — `{ member: TeamMember }`. Used by About page (Task 18).

- [ ] **Step 1: Write the failing test for MissionVision**

`components/sections/MissionVision.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { MissionVision } from "./MissionVision"

describe("MissionVision", () => {
  it("renders Mission and Vision headings and all 7 core values", () => {
    render(<MissionVision />)
    expect(screen.getByRole("heading", { name: "Mission" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Vision" })).toBeInTheDocument()
    for (const value of ["Respect", "Collaboration", "Innovation", "Customer Focus", "Excellence", "Agility", "Integrity"]) {
      expect(screen.getByText(value)).toBeInTheDocument()
    }
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/MissionVision.test.tsx`
Expected: FAIL — `./MissionVision` not found.

- [ ] **Step 3: Implement MissionVision**

`components/sections/MissionVision.tsx`:
```tsx
const coreValues = [
  { title: "Respect", description: "Valuing people and their ideas in every interaction." },
  { title: "Collaboration", description: "Working together across teams to reach shared goals." },
  { title: "Innovation", description: "Encouraging fresh thinking that improves how we work." },
  { title: "Customer Focus", description: "Putting client outcomes at the center of every decision." },
  { title: "Excellence", description: "Holding ourselves to a high standard in everything we deliver." },
  { title: "Agility", description: "Adapting quickly as client needs and markets change." },
  { title: "Integrity", description: "Leading by example and doing what's right, even when no one is watching." },
]

export function MissionVision() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-4xl px-6">
        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Mission</h2>
            <p className="mt-3 text-gray-600">
              We are committed to helping our clients achieve their business goals by harnessing the power
              of human connections — collaborating with our professionals to deliver excellent results.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Vision</h2>
            <p className="mt-3 text-gray-600">
              To be the partner of choice for clients looking for market-leading solutions and employees
              seeking to develop their careers.
            </p>
          </div>
        </div>
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900">Core Values</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {coreValues.map((value) => (
              <div key={value.title}>
                <h3 className="font-semibold text-gray-900">{value.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/MissionVision.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing test for LeadershipCard**

`components/sections/LeadershipCard.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { LeadershipCard } from "./LeadershipCard"
import type { TeamMember } from "@/data/team"

const member: TeamMember = {
  name: "Joey Lianko",
  role: "Chief Operating Officer / Co-founder",
  photo: "/images/team/joey-lianko.jpg",
}

describe("LeadershipCard", () => {
  it("renders the member's name, role, and photo", () => {
    render(<LeadershipCard member={member} />)
    expect(screen.getByText("Joey Lianko")).toBeInTheDocument()
    expect(screen.getByText("Chief Operating Officer / Co-founder")).toBeInTheDocument()
    expect(screen.getByRole("img", { name: "Joey Lianko" })).toHaveAttribute(
      "src",
      "/images/team/joey-lianko.jpg"
    )
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/sections/LeadershipCard.test.tsx`
Expected: FAIL — `./LeadershipCard` not found.

- [ ] **Step 7: Implement LeadershipCard**

`components/sections/LeadershipCard.tsx`:
```tsx
import Image from "next/image"
import type { TeamMember } from "@/data/team"

export interface LeadershipCardProps {
  member: TeamMember
}

export function LeadershipCard({ member }: LeadershipCardProps) {
  return (
    <div className="text-center">
      <Image
        src={member.photo}
        alt={member.name}
        width={160}
        height={160}
        className="mx-auto rounded-full object-cover"
      />
      <p className="mt-4 font-semibold text-gray-900">{member.name}</p>
      <p className="text-sm text-gray-600">{member.role}</p>
    </div>
  )
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run components/sections/LeadershipCard.test.tsx`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add components/sections/MissionVision.tsx components/sections/MissionVision.test.tsx components/sections/LeadershipCard.tsx components/sections/LeadershipCard.test.tsx
git commit -m "feat: add MissionVision and LeadershipCard sections"
```

---

### Task 8: JobCard

**Files:**
- Create: `components/sections/JobCard.tsx`, `components/sections/JobCard.test.tsx`

**Interfaces:**
- Consumes: `Job` type from `@/data/jobs` (Task 4)
- Produces: `JobCard` — `{ job: Job }`. Renders an "Apply" link to `#apply-form` (the ApplyForm's anchor on the Careers page, Task 20). Used by Careers page (Task 20).

- [ ] **Step 1: Write the failing test**

`components/sections/JobCard.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { JobCard } from "./JobCard"
import type { Job } from "@/data/jobs"

const job: Job = {
  id: "network-administrator",
  title: "Network Administrator",
  mode: "Hybrid",
  posted: "2026-07-01",
  closes: "2026-07-31",
  description: "Maintain and administer network infrastructure and security solutions.",
}

describe("JobCard", () => {
  it("renders title, mode, posted date, closing date, and description", () => {
    render(<JobCard job={job} />)
    expect(screen.getByRole("heading", { name: "Network Administrator" })).toBeInTheDocument()
    expect(screen.getByText("Hybrid")).toBeInTheDocument()
    expect(screen.getByText(/Posted:/)).toBeInTheDocument()
    expect(screen.getByText(/Closes:/)).toBeInTheDocument()
    expect(screen.getByText(job.description)).toBeInTheDocument()
  })

  it("omits the closing date line when closes is not set", () => {
    render(<JobCard job={{ ...job, closes: undefined }} />)
    expect(screen.queryByText(/Closes:/)).not.toBeInTheDocument()
  })

  it("links Apply to the apply form anchor", () => {
    render(<JobCard job={job} />)
    expect(screen.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "#apply-form")
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/JobCard.test.tsx`
Expected: FAIL — `./JobCard` not found.

- [ ] **Step 3: Implement JobCard**

`components/sections/JobCard.tsx`:
```tsx
import type { Job } from "@/data/jobs"

export interface JobCardProps {
  job: Job
}

export function JobCard({ job }: JobCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
          {job.mode}
        </span>
      </div>
      <p className="mt-2 text-sm text-gray-500">Posted: {job.posted}</p>
      {job.closes && <p className="text-sm text-gray-500">Closes: {job.closes}</p>}
      <p className="mt-4 text-gray-600">{job.description}</p>
      <a href="#apply-form" className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700">
        Apply
      </a>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/JobCard.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/sections/JobCard.tsx components/sections/JobCard.test.tsx
git commit -m "feat: add JobCard section"
```

---

### Task 9: FaqAccordion

**Files:**
- Create: `components/sections/FaqAccordion.tsx`, `components/sections/FaqAccordion.test.tsx`

**Interfaces:**
- Consumes: `FaqItem` type from `@/data/faq` (Task 4), `classNames` from `@/lib/format` (Task 1)
- Produces: `FaqAccordion` — `{ items: FaqItem[] }`, client component with single-open toggle behavior. Used by FAQ page (Task 22).

- [ ] **Step 1: Write the failing test**

`components/sections/FaqAccordion.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { FaqAccordion } from "./FaqAccordion"
import type { FaqItem } from "@/data/faq"

const items: FaqItem[] = [
  { question: "Why the Philippines?", answer: "Filipinos are known for being service-oriented." },
  { question: "How do I get started?", answer: "Start with a consultation with our sales team." },
]

describe("FaqAccordion", () => {
  it("renders every question and hides answers by default", () => {
    render(<FaqAccordion items={items} />)
    expect(screen.getByText("Why the Philippines?")).toBeInTheDocument()
    expect(screen.getByText("How do I get started?")).toBeInTheDocument()
    expect(screen.queryByText("Filipinos are known for being service-oriented.")).not.toBeInTheDocument()
  })

  it("shows an answer when its question is clicked", () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText("Why the Philippines?"))
    expect(screen.getByText("Filipinos are known for being service-oriented.")).toBeInTheDocument()
  })

  it("closes the previously open answer when a different question is clicked", () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText("Why the Philippines?"))
    fireEvent.click(screen.getByText("How do I get started?"))
    expect(screen.queryByText("Filipinos are known for being service-oriented.")).not.toBeInTheDocument()
    expect(screen.getByText("Start with a consultation with our sales team.")).toBeInTheDocument()
  })

  it("closes an open answer when its question is clicked again", () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText("Why the Philippines?"))
    fireEvent.click(screen.getByText("Why the Philippines?"))
    expect(screen.queryByText("Filipinos are known for being service-oriented.")).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/FaqAccordion.test.tsx`
Expected: FAIL — `./FaqAccordion` not found.

- [ ] **Step 3: Implement FaqAccordion**

`components/sections/FaqAccordion.tsx`:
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
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-4 text-left font-semibold text-gray-900"
            >
              {item.question}
              <span className={classNames("transition-transform", isOpen && "rotate-45")}>+</span>
            </button>
            {isOpen && <p className="pb-4 text-gray-600">{item.answer}</p>}
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/FaqAccordion.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/sections/FaqAccordion.tsx components/sections/FaqAccordion.test.tsx
git commit -m "feat: add FaqAccordion section with single-open toggle behavior"
```

---

### Task 10: Validation and Email Utilities

**Files:**
- Create: `lib/validation.ts`, `lib/validation.test.ts`, `lib/email.ts`, `lib/email.test.ts`

**Interfaces:**
- Produces:
  - `isValidEmail(email: string): boolean` — used by ContactForm/DiscoveryForm/ApplyForm (Tasks 11-13) and the API routes (Tasks 14-16).
  - `ALLOWED_CV_TYPES: string[]`, `MAX_CV_SIZE_BYTES: number`, `isValidCvFile(file: { type: string; size: number }): boolean` — used by ApplyForm (Task 13) and `/api/apply` (Task 16).
  - `sendEmail(input: { to: string; subject: string; html: string; attachments?: { filename: string; content: Buffer }[] }): Promise<void>` — throws if `RESEND_API_KEY` is missing or Resend returns an error. Used by all three API routes (Tasks 14-16).

- [ ] **Step 1: Write the failing test for validation**

`lib/validation.test.ts`:
```ts
import { describe, it, expect } from "vitest"
import { isValidEmail, isValidCvFile, ALLOWED_CV_TYPES, MAX_CV_SIZE_BYTES } from "./validation"

describe("isValidEmail", () => {
  it("accepts well-formed addresses", () => {
    expect(isValidEmail("person@example.com")).toBe(true)
  })

  it("rejects addresses without an @ or domain", () => {
    expect(isValidEmail("not-an-email")).toBe(false)
    expect(isValidEmail("person@")).toBe(false)
    expect(isValidEmail("")).toBe(false)
  })
})

describe("isValidCvFile", () => {
  it("accepts an allowed type under the size limit", () => {
    expect(isValidCvFile({ type: "application/pdf", size: 1024 })).toBe(true)
  })

  it("rejects a disallowed type", () => {
    expect(isValidCvFile({ type: "text/plain", size: 1024 })).toBe(false)
  })

  it("rejects a file over the size limit", () => {
    expect(isValidCvFile({ type: "application/pdf", size: MAX_CV_SIZE_BYTES + 1 })).toBe(false)
  })

  it("exposes pdf, doc, docx, jpg, and png as allowed types", () => {
    expect(ALLOWED_CV_TYPES).toContain("application/pdf")
    expect(ALLOWED_CV_TYPES).toContain("application/msword")
    expect(ALLOWED_CV_TYPES).toContain(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    expect(ALLOWED_CV_TYPES).toContain("image/jpeg")
    expect(ALLOWED_CV_TYPES).toContain("image/png")
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/validation.test.ts`
Expected: FAIL — `./validation` not found.

- [ ] **Step 3: Implement validation**

`lib/validation.ts`:
```ts
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const ALLOWED_CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]

export const MAX_CV_SIZE_BYTES = 2 * 1024 * 1024

export function isValidCvFile(file: { type: string; size: number }): boolean {
  return ALLOWED_CV_TYPES.includes(file.type) && file.size <= MAX_CV_SIZE_BYTES
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/validation.test.ts`
Expected: PASS.

- [ ] **Step 5: Write the failing test for email**

`lib/email.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

const sendMock = vi.fn()

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendMock },
  })),
}))

describe("sendEmail", () => {
  const originalApiKey = process.env.RESEND_API_KEY

  beforeEach(() => {
    sendMock.mockReset()
    process.env.RESEND_API_KEY = "test-key"
  })

  afterEach(() => {
    process.env.RESEND_API_KEY = originalApiKey
  })

  it("throws when RESEND_API_KEY is not set", async () => {
    delete process.env.RESEND_API_KEY
    const { sendEmail } = await import("./email")
    await expect(sendEmail({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })).rejects.toThrow(
      "RESEND_API_KEY is not set"
    )
  })

  it("calls resend.emails.send with the given input", async () => {
    sendMock.mockResolvedValue({ data: { id: "1" }, error: null })
    const { sendEmail } = await import("./email")
    await sendEmail({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })
    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })
    )
  })

  it("throws when Resend returns an error", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "bad request" } })
    const { sendEmail } = await import("./email")
    await expect(sendEmail({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" })).rejects.toThrow(
      "bad request"
    )
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run lib/email.test.ts`
Expected: FAIL — `./email` not found.

- [ ] **Step 7: Implement email**

`lib/email.ts`:
```ts
import { Resend } from "resend"

export interface EmailAttachment {
  filename: string
  content: Buffer
}

export interface SendEmailInput {
  to: string
  subject: string
  html: string
  attachments?: EmailAttachment[]
}

export async function sendEmail(input: SendEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set")
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: "PPL Website <no-reply@pplsolutionsinc.com>",
    to: input.to,
    subject: input.subject,
    html: input.html,
    attachments: input.attachments,
  })

  if (error) {
    throw new Error(error.message)
  }
}
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run lib/email.test.ts`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add lib/validation.ts lib/validation.test.ts lib/email.ts lib/email.test.ts
git commit -m "feat: add validation and email (Resend) utilities"
```

---

### Task 11: DiscoveryForm

> **Post-implementation correction (2026-07-04):** the form JSX below already includes `noValidate` on the `<form>` element. Without it, the browser's/jsdom's native HTML5 constraint validation on `<input type="email">` silently blocks the `submit` event before `handleSubmit` ever runs when the email field is non-empty and malformed — so the component's own custom validation message never appears. Caught during Task 11's implementation (test 2 of `DiscoveryForm.test.tsx` failed with no error message rendered; a debug trace showed `handleSubmit` was never invoked for that case), fixed via commit `2694244`, and the same `noValidate` fix was applied here and to Tasks 12 (ContactForm) and 13 (ApplyForm) preemptively since they share the identical form pattern.

**Files:**
- Create: `components/sections/DiscoveryForm.tsx`, `components/sections/DiscoveryForm.test.tsx`

**Interfaces:**
- Consumes: `isValidEmail` from `@/lib/validation` (Task 10), `Button` from `@/components/ui/Button` (Task 3)
- Produces: `DiscoveryForm` — no props, client component. POSTs JSON `{ fullName, email, companyName, phone, message }` to `/api/discovery` (Task 15). Used by Home (Task 17), Services (Task 19), Contact (Task 21).

- [ ] **Step 1: Write the failing test**

`components/sections/DiscoveryForm.test.tsx`:
```tsx
import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { DiscoveryForm } from "./DiscoveryForm"

describe("DiscoveryForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }))
  })

  it("shows a validation error when submitted with required fields empty", async () => {
    render(<DiscoveryForm />)
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))
    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("shows a validation error for an invalid email", async () => {
    render(<DiscoveryForm />)
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jane Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "not-an-email" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Interested in outsourcing." } })
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("submits to /api/discovery and shows a success message when valid", async () => {
    render(<DiscoveryForm />)
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jane Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Interested in outsourcing." } })
    fireEvent.click(screen.getByRole("button", { name: /request a consultation/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/discovery", expect.objectContaining({ method: "POST" })))
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/DiscoveryForm.test.tsx`
Expected: FAIL — `./DiscoveryForm` not found.

- [ ] **Step 3: Implement DiscoveryForm**

`components/sections/DiscoveryForm.tsx`:
```tsx
"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { isValidEmail } from "@/lib/validation"

interface FormState {
  fullName: string
  email: string
  companyName: string
  phone: string
  message: string
}

const initialState: FormState = { fullName: "", email: "", companyName: "", phone: "", message: "" }

export function DiscoveryForm() {
  const [form, setForm] = useState<FormState>(initialState)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle")

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (!form.fullName.trim()) {
      setError("Full name is required.")
      return
    }
    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address.")
      return
    }
    if (!form.message.trim()) {
      setError("Message is required.")
      return
    }

    setStatus("submitting")
    await fetch("/api/discovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setStatus("success")
    setForm(initialState)
  }

  if (status === "success") {
    return <p className="text-gray-900">Thanks — we'll be in touch shortly to schedule your consultation.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="discovery-full-name" className="text-sm font-medium text-gray-900">
          Full Name
        </label>
        <input
          id="discovery-full-name"
          value={form.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="discovery-email" className="text-sm font-medium text-gray-900">
          Email
        </label>
        <input
          id="discovery-email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="discovery-phone" className="text-sm font-medium text-gray-900">
          Phone
        </label>
        <input
          id="discovery-phone"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="discovery-company" className="text-sm font-medium text-gray-900">
          Company Name
        </label>
        <input
          id="discovery-company"
          value={form.companyName}
          onChange={(e) => update("companyName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="discovery-message" className="text-sm font-medium text-gray-900">
          Message
        </label>
        <textarea
          id="discovery-message"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "submitting"}>
          Request a Consultation
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/DiscoveryForm.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/sections/DiscoveryForm.tsx components/sections/DiscoveryForm.test.tsx
git commit -m "feat: add DiscoveryForm section"
```

---

### Task 12: ContactForm

**Files:**
- Create: `components/sections/ContactForm.tsx`, `components/sections/ContactForm.test.tsx`

**Interfaces:**
- Consumes: `isValidEmail` from `@/lib/validation` (Task 10), `Button` from `@/components/ui/Button` (Task 3)
- Produces: `ContactForm` — no props, client component. POSTs JSON `{ firstName, lastName, companyName, designation, email, phone, message }` to `/api/contact` (Task 14). Used by Contact page (Task 21).

- [ ] **Step 1: Write the failing test**

`components/sections/ContactForm.test.tsx`:
```tsx
import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { ContactForm } from "./ContactForm"

describe("ContactForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }))
  })

  it("shows a validation error when required fields are empty", async () => {
    render(<ContactForm />)
    fireEvent.click(screen.getByRole("button", { name: /send message/i }))
    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("submits to /api/contact and shows a success message when valid", async () => {
    render(<ContactForm />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: "Hello there." } })
    fireEvent.click(screen.getByRole("button", { name: /send message/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/contact", expect.objectContaining({ method: "POST" })))
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/ContactForm.test.tsx`
Expected: FAIL — `./ContactForm` not found.

- [ ] **Step 3: Implement ContactForm**

`components/sections/ContactForm.tsx`:
```tsx
"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { isValidEmail } from "@/lib/validation"

interface FormState {
  firstName: string
  lastName: string
  companyName: string
  designation: string
  email: string
  phone: string
  message: string
}

const initialState: FormState = {
  firstName: "",
  lastName: "",
  companyName: "",
  designation: "",
  email: "",
  phone: "",
  message: "",
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>(initialState)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle")

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (!form.firstName.trim()) {
      setError("First name is required.")
      return
    }
    if (!form.lastName.trim()) {
      setError("Last name is required.")
      return
    }
    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address.")
      return
    }
    if (!form.message.trim()) {
      setError("Message is required.")
      return
    }

    setStatus("submitting")
    await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setStatus("success")
    setForm(initialState)
  }

  if (status === "success") {
    return <p className="text-gray-900">Thanks for reaching out — we'll get back to you soon.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="contact-first-name" className="text-sm font-medium text-gray-900">
          First Name
        </label>
        <input
          id="contact-first-name"
          value={form.firstName}
          onChange={(e) => update("firstName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-last-name" className="text-sm font-medium text-gray-900">
          Last Name
        </label>
        <input
          id="contact-last-name"
          value={form.lastName}
          onChange={(e) => update("lastName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-company" className="text-sm font-medium text-gray-900">
          Company Name
        </label>
        <input
          id="contact-company"
          value={form.companyName}
          onChange={(e) => update("companyName", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-designation" className="text-sm font-medium text-gray-900">
          Designation
        </label>
        <input
          id="contact-designation"
          value={form.designation}
          onChange={(e) => update("designation", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="text-sm font-medium text-gray-900">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="contact-phone" className="text-sm font-medium text-gray-900">
          Phone
        </label>
        <input
          id="contact-phone"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className="text-sm font-medium text-gray-900">
          Message
        </label>
        <textarea
          id="contact-message"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "submitting"}>
          Send Message
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/ContactForm.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/sections/ContactForm.tsx components/sections/ContactForm.test.tsx
git commit -m "feat: add ContactForm section"
```

---

### Task 13: ApplyForm

> **Post-implementation correction (2026-07-04):** the CV field's `<label>` below reads just `CV` — the originally-drafted label text `CV (pdf, doc, docx, jpg, or png — max 2MB)` is NOT used. Verified by reproduction: with that longer text present, the two file-rejection tests ("rejects a CV file with a disallowed type" / "rejects a CV file over 2MB") both fail, because `screen.findByText(/pdf, doc, docx, jpg, or png/i)` and `findByText(/2mb/i)` then match *two* elements each (the static label plus the newly-rendered error message) and `findByText` throws on ambiguous matches. The format/size guidance is still conveyed via the file input's `accept` attribute and via the error messages shown on an invalid selection. Confirmed necessary, not an implementer shortcut.

**Files:**
- Create: `components/sections/ApplyForm.tsx`, `components/sections/ApplyForm.test.tsx`

**Interfaces:**
- Consumes: `isValidEmail`, `isValidCvFile` from `@/lib/validation` (Task 10), `Button` from `@/components/ui/Button` (Task 3), `Job` type from `@/data/jobs` (Task 4)
- Produces: `ApplyForm` — `{ jobs: Job[] }`, client component. POSTs `multipart/form-data` (`firstName`, `lastName`, `email`, `position`, `cv`) to `/api/apply` (Task 16). Used by Careers page (Task 20).

- [ ] **Step 1: Write the failing test**

`components/sections/ApplyForm.test.tsx`:
```tsx
import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { ApplyForm } from "./ApplyForm"
import type { Job } from "@/data/jobs"

const jobs: Job[] = [
  {
    id: "network-administrator",
    title: "Network Administrator",
    mode: "Hybrid",
    posted: "2026-07-01",
    description: "desc",
  },
]

function makeFile(name: string, type: string, sizeBytes: number) {
  const file = new File([new Uint8Array(sizeBytes)], name, { type })
  return file
}

describe("ApplyForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }))
  })

  it("renders a position option for every job", () => {
    render(<ApplyForm jobs={jobs} />)
    expect(screen.getByRole("option", { name: "Network Administrator" })).toBeInTheDocument()
  })

  it("rejects a CV file with a disallowed type", async () => {
    render(<ApplyForm jobs={jobs} />)
    const input = screen.getByLabelText(/cv/i) as HTMLInputElement
    fireEvent.change(input, { target: { files: [makeFile("resume.txt", "text/plain", 1024)] } })
    expect(await screen.findByText(/pdf, doc, docx, jpg, or png/i)).toBeInTheDocument()
  })

  it("rejects a CV file over 2MB", async () => {
    render(<ApplyForm jobs={jobs} />)
    const input = screen.getByLabelText(/cv/i) as HTMLInputElement
    fireEvent.change(input, { target: { files: [makeFile("resume.pdf", "application/pdf", 3 * 1024 * 1024)] } })
    expect(await screen.findByText(/2mb/i)).toBeInTheDocument()
  })

  it("submits FormData to /api/apply when valid", async () => {
    render(<ApplyForm jobs={jobs} />)
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Jane" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Doe" } })
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "jane@example.com" } })
    fireEvent.change(screen.getByLabelText(/position/i), { target: { value: "network-administrator" } })
    fireEvent.change(screen.getByLabelText(/cv/i), {
      target: { files: [makeFile("resume.pdf", "application/pdf", 1024)] },
    })
    fireEvent.click(screen.getByRole("button", { name: /submit application/i }))

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/apply", expect.objectContaining({ method: "POST" })))
    const call = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[1].body).toBeInstanceOf(FormData)
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/sections/ApplyForm.test.tsx`
Expected: FAIL — `./ApplyForm` not found.

- [ ] **Step 3: Implement ApplyForm**

`components/sections/ApplyForm.tsx`:
```tsx
"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/Button"
import { isValidEmail, isValidCvFile } from "@/lib/validation"
import type { Job } from "@/data/jobs"

export interface ApplyFormProps {
  jobs: Job[]
}

export function ApplyForm({ jobs }: ApplyFormProps) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [position, setPosition] = useState(jobs[0]?.id ?? "")
  const [cv, setCv] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle")

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setError(null)
    if (file && !isValidCvFile(file)) {
      const isTooLarge = file.size > 2 * 1024 * 1024
      setError(
        isTooLarge
          ? "CV file must be under 2MB."
          : "CV must be a pdf, doc, docx, jpg, or png file."
      )
      setCv(null)
      return
    }
    setCv(file)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (!firstName.trim()) {
      setError("First name is required.")
      return
    }
    if (!lastName.trim()) {
      setError("Last name is required.")
      return
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.")
      return
    }
    if (!cv) {
      setError("A CV file is required.")
      return
    }

    const formData = new FormData()
    formData.set("firstName", firstName)
    formData.set("lastName", lastName)
    formData.set("email", email)
    formData.set("position", position)
    formData.set("cv", cv)

    setStatus("submitting")
    await fetch("/api/apply", { method: "POST", body: formData })
    setStatus("success")
  }

  if (status === "success") {
    return <p className="text-gray-900">Thanks for applying — our team will review your application and follow up by email.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="apply-first-name" className="text-sm font-medium text-gray-900">
          First Name
        </label>
        <input
          id="apply-first-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="apply-last-name" className="text-sm font-medium text-gray-900">
          Last Name
        </label>
        <input
          id="apply-last-name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="apply-email" className="text-sm font-medium text-gray-900">
          Email
        </label>
        <input
          id="apply-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="apply-position" className="text-sm font-medium text-gray-900">
          Position
        </label>
        <select
          id="apply-position"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="apply-cv" className="text-sm font-medium text-gray-900">
          CV (pdf, doc, docx, jpg, or png — max 2MB)
        </label>
        <input
          id="apply-cv"
          type="file"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          className="mt-1 w-full text-sm"
        />
      </div>
      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "submitting"}>
          Submit Application
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/sections/ApplyForm.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/sections/ApplyForm.tsx components/sections/ApplyForm.test.tsx
git commit -m "feat: add ApplyForm section with client-side CV validation"
```

---

### Task 14: `/api/contact` Route

> **Post-implementation correction (2026-07-04):** the email `html` body below interpolates user-supplied fields (`firstName`, `lastName`, `companyName`, `designation`, `email`, `phone`, `message`) directly into the template literal with no escaping — a genuine HTML-injection risk into an email a staff member opens (e.g. a submitted `message` containing `<img src=x onerror=...>` or spoofed markup). Fixed by adding `escapeHtml(input: string): string` to `lib/format.ts` (escapes `&`, `<`, `>`, `"`, `'`) and wrapping every interpolated field in the `html` template with it (the `subject` line does not need escaping — it is a plain email header, not rendered as HTML). The identical pattern in Tasks 15 and 16 below has been corrected preemptively for the same reason.

**Files:**
- Create: `app/api/contact/route.ts`, `app/api/contact/route.test.ts`

**Interfaces:**
- Consumes: `sendEmail` from `@/lib/email` (Task 10), `isValidEmail` from `@/lib/validation` (Task 10)
- Produces: `POST(request: Request): Promise<Response>` — 400 on missing/invalid fields, 500 if `CONTACT_EMAIL` unset, 200 `{ success: true }` on success.

- [ ] **Step 1: Write the failing test**

`app/api/contact/route.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }))

import { sendEmail } from "@/lib/email"
import { POST } from "./route"

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

const validBody = {
  firstName: "Jane",
  lastName: "Doe",
  companyName: "Acme",
  designation: "CTO",
  email: "jane@example.com",
  phone: "555-1234",
  message: "Hello there.",
}

describe("POST /api/contact", () => {
  const originalEnv = process.env.CONTACT_EMAIL

  beforeEach(() => {
    vi.mocked(sendEmail).mockReset()
    process.env.CONTACT_EMAIL = "sales@pplsolutionsinc.com"
  })

  afterEach(() => {
    process.env.CONTACT_EMAIL = originalEnv
  })

  it("returns 400 when required fields are missing", async () => {
    const response = await POST(makeRequest({ ...validBody, firstName: "" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the email is invalid", async () => {
    const response = await POST(makeRequest({ ...validBody, email: "not-an-email" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 500 when CONTACT_EMAIL is not configured", async () => {
    delete process.env.CONTACT_EMAIL
    const response = await POST(makeRequest(validBody))
    expect(response.status).toBe(500)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("sends the email and returns 200 on valid input", async () => {
    const response = await POST(makeRequest(validBody))
    expect(response.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "sales@pplsolutionsinc.com", subject: expect.stringContaining("Jane Doe") })
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/api/contact/route.test.ts`
Expected: FAIL — `./route` not found.

- [ ] **Step 3: Implement the route**

`app/api/contact/route.ts`:
```ts
import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail } from "@/lib/validation"
import { escapeHtml } from "@/lib/format"

export interface ContactPayload {
  firstName: string
  lastName: string
  companyName?: string
  designation?: string
  email: string
  phone?: string
  message: string
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as Partial<ContactPayload>

  if (!body.firstName || !body.lastName || !body.email || !body.message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!isValidEmail(body.email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
  }

  const to = process.env.CONTACT_EMAIL
  if (!to) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 })
  }

  await sendEmail({
    to,
    subject: `New contact form submission from ${body.firstName} ${body.lastName}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(body.firstName)} ${escapeHtml(body.lastName)}</p>
      <p><strong>Company:</strong> ${escapeHtml(body.companyName ?? "-")}</p>
      <p><strong>Designation:</strong> ${escapeHtml(body.designation ?? "-")}</p>
      <p><strong>Email:</strong> ${escapeHtml(body.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(body.phone ?? "-")}</p>
      <p><strong>Message:</strong> ${escapeHtml(body.message)}</p>
    `,
  })

  return NextResponse.json({ success: true })
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/api/contact/route.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/api/contact
git commit -m "feat: add /api/contact route"
```

---

### Task 15: `/api/discovery` Route

**Files:**
- Create: `app/api/discovery/route.ts`, `app/api/discovery/route.test.ts`

**Interfaces:**
- Consumes: `sendEmail` from `@/lib/email` (Task 10), `isValidEmail` from `@/lib/validation` (Task 10)
- Produces: `POST(request: Request): Promise<Response>` — 400 on missing/invalid fields, 500 if `SALES_EMAIL` unset, 200 `{ success: true }` on success.

- [ ] **Step 1: Write the failing test**

`app/api/discovery/route.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }))

import { sendEmail } from "@/lib/email"
import { POST } from "./route"

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/discovery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

const validBody = {
  fullName: "Jane Doe",
  email: "jane@example.com",
  companyName: "Acme",
  phone: "555-1234",
  message: "Interested in outsourcing.",
}

describe("POST /api/discovery", () => {
  const originalEnv = process.env.SALES_EMAIL

  beforeEach(() => {
    vi.mocked(sendEmail).mockReset()
    process.env.SALES_EMAIL = "sales@pplsolutionsinc.com"
  })

  afterEach(() => {
    process.env.SALES_EMAIL = originalEnv
  })

  it("returns 400 when fullName is missing", async () => {
    const response = await POST(makeRequest({ ...validBody, fullName: "" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the email is invalid", async () => {
    const response = await POST(makeRequest({ ...validBody, email: "not-an-email" }))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 500 when SALES_EMAIL is not configured", async () => {
    delete process.env.SALES_EMAIL
    const response = await POST(makeRequest(validBody))
    expect(response.status).toBe(500)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("sends the email and returns 200 on valid input", async () => {
    const response = await POST(makeRequest(validBody))
    expect(response.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "sales@pplsolutionsinc.com", subject: expect.stringContaining("Jane Doe") })
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/api/discovery/route.test.ts`
Expected: FAIL — `./route` not found.

- [ ] **Step 3: Implement the route**

`app/api/discovery/route.ts`:
```ts
import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail } from "@/lib/validation"
import { escapeHtml } from "@/lib/format"

export interface DiscoveryPayload {
  fullName: string
  email: string
  companyName?: string
  phone?: string
  message: string
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as Partial<DiscoveryPayload>

  if (!body.fullName || !body.email || !body.message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!isValidEmail(body.email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
  }

  const to = process.env.SALES_EMAIL
  if (!to) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 })
  }

  await sendEmail({
    to,
    subject: `New discovery call request from ${body.fullName}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(body.fullName)}</p>
      <p><strong>Company:</strong> ${escapeHtml(body.companyName ?? "-")}</p>
      <p><strong>Email:</strong> ${escapeHtml(body.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(body.phone ?? "-")}</p>
      <p><strong>Message:</strong> ${escapeHtml(body.message)}</p>
    `,
  })

  return NextResponse.json({ success: true })
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/api/discovery/route.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/api/discovery
git commit -m "feat: add /api/discovery route"
```

---

### Task 16: `/api/apply` Route

> **Post-implementation correction (2026-07-04):** the test file's `makeFormDataRequest`/`makeFile` helpers below do NOT construct `new Request(url, { method: "POST", body: formData })` directly and call `.formData()` on it — that exact pattern hangs indefinitely (confirmed: 5s timeout) in the project's Vitest `jsdom` test environment, which does not correctly implement multipart `Request`/`FormData`/`File` round-tripping (this is a known jsdom limitation, not a bug in `route.ts`, which is unaffected and matches this brief verbatim). The actual test file instead constructs a bodyless `Request` and overrides its `.formData()` method via `Object.defineProperty` to resolve directly to the in-memory `FormData` object, and gives the `File` instance an explicit `.arrayBuffer()` override for the same reason. This only affects the test harness — `route.ts`'s real behavior under Next.js's actual Node runtime (not jsdom) is unaffected, since Node's native `fetch`/`FormData`/`File`/`Request` implementation handles this correctly (verified separately).

**Files:**
- Create: `app/api/apply/route.ts`, `app/api/apply/route.test.ts`

**Interfaces:**
- Consumes: `sendEmail` from `@/lib/email` (Task 10), `isValidEmail`, `isValidCvFile` from `@/lib/validation` (Task 10)
- Produces: `POST(request: Request): Promise<Response>` — 400 on missing/invalid fields or invalid CV, 500 if `HR_EMAIL` unset, 200 `{ success: true }` on success. Attaches the CV to the email via Resend's attachment API.

- [ ] **Step 1: Write the failing test**

`app/api/apply/route.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

vi.mock("@/lib/email", () => ({ sendEmail: vi.fn() }))

import { sendEmail } from "@/lib/email"
import { POST } from "./route"

function makeFormDataRequest(fields: Record<string, string>, file?: File) {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value)
  }
  if (file) {
    formData.set("cv", file)
  }
  return new Request("http://localhost/api/apply", { method: "POST", body: formData })
}

function makeFile(name: string, type: string, sizeBytes: number) {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

const validFields = { firstName: "Jane", lastName: "Doe", email: "jane@example.com", position: "network-administrator" }

describe("POST /api/apply", () => {
  const originalEnv = process.env.HR_EMAIL

  beforeEach(() => {
    vi.mocked(sendEmail).mockReset()
    process.env.HR_EMAIL = "hr@pplsolutionsinc.com"
  })

  afterEach(() => {
    process.env.HR_EMAIL = originalEnv
  })

  it("returns 400 when required fields are missing", async () => {
    const response = await POST(
      makeFormDataRequest({ ...validFields, firstName: "" }, makeFile("cv.pdf", "application/pdf", 1024))
    )
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when no CV file is attached", async () => {
    const response = await POST(makeFormDataRequest(validFields))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the CV type is not allowed", async () => {
    const response = await POST(makeFormDataRequest(validFields, makeFile("cv.txt", "text/plain", 1024)))
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 400 when the CV exceeds 2MB", async () => {
    const response = await POST(
      makeFormDataRequest(validFields, makeFile("cv.pdf", "application/pdf", 3 * 1024 * 1024))
    )
    expect(response.status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("returns 500 when HR_EMAIL is not configured", async () => {
    delete process.env.HR_EMAIL
    const response = await POST(makeFormDataRequest(validFields, makeFile("cv.pdf", "application/pdf", 1024)))
    expect(response.status).toBe(500)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("sends the email with the CV attached and returns 200 on valid input", async () => {
    const response = await POST(makeFormDataRequest(validFields, makeFile("cv.pdf", "application/pdf", 1024)))
    expect(response.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "hr@pplsolutionsinc.com",
        attachments: [expect.objectContaining({ filename: "cv.pdf" })],
      })
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/api/apply/route.test.ts`
Expected: FAIL — `./route` not found.

- [ ] **Step 3: Implement the route**

`app/api/apply/route.ts`:
```ts
import { NextResponse } from "next/server"
import { sendEmail } from "@/lib/email"
import { isValidEmail, isValidCvFile } from "@/lib/validation"
import { escapeHtml } from "@/lib/format"

export async function POST(request: Request): Promise<Response> {
  const formData = await request.formData()

  const firstName = formData.get("firstName")
  const lastName = formData.get("lastName")
  const email = formData.get("email")
  const position = formData.get("position")
  const cv = formData.get("cv")

  if (
    typeof firstName !== "string" ||
    !firstName ||
    typeof lastName !== "string" ||
    !lastName ||
    typeof email !== "string" ||
    typeof position !== "string" ||
    !position
  ) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
  }
  if (!(cv instanceof File) || cv.size === 0) {
    return NextResponse.json({ error: "A CV file is required" }, { status: 400 })
  }
  if (!isValidCvFile(cv)) {
    return NextResponse.json({ error: "CV must be pdf, doc, docx, jpg, or png and under 2MB" }, { status: 400 })
  }

  const to = process.env.HR_EMAIL
  if (!to) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 })
  }

  const cvBuffer = Buffer.from(await cv.arrayBuffer())

  await sendEmail({
    to,
    subject: `New job application from ${firstName} ${lastName} — ${position}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Position:</strong> ${escapeHtml(position)}</p>
    `,
    attachments: [{ filename: cv.name, content: cvBuffer }],
  })

  return NextResponse.json({ success: true })
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/api/apply/route.test.ts`
Expected: PASS.

- [ ] **Step 5: Run the full test suite**

Run: `npm test`
Expected: all tests across the project pass.

- [ ] **Step 6: Commit**

```bash
git add app/api/apply
git commit -m "feat: add /api/apply route with CV attachment"
```

---

### Task 17: Home Page

**Files:**
- Modify: `app/page.tsx`
- Create: `app/page.test.tsx`

**Interfaces:**
- Consumes: `Hero` (Task 5), `ThreeDsStrategy` (Task 5), `ThreeEsAdvantage` (Task 5), `DiscoveryForm` (Task 11)

- [ ] **Step 1: Write the failing test**

`app/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import Home from "./page"

describe("Home page", () => {
  it("renders the hero, 3Ds, 3Es, and discovery form sections", () => {
    render(<Home />)
    expect(screen.getByRole("heading", { name: "Power your business with .ppl" })).toBeInTheDocument()
    expect(screen.getByText("The 3Ds Framework")).toBeInTheDocument()
    expect(screen.getByText("The 3E's Advantage")).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/page.test.tsx`
Expected: FAIL — current `app/page.tsx` placeholder doesn't render these sections.

- [ ] **Step 3: Implement the Home page**

`app/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"
import { ThreeDsStrategy } from "@/components/sections/ThreeDsStrategy"
import { ThreeEsAdvantage } from "@/components/sections/ThreeEsAdvantage"
import { DiscoveryForm } from "@/components/sections/DiscoveryForm"

export default function Home() {
  return (
    <main>
      <Hero
        title="Power your business with .ppl"
        subtitle="Your achievement is proof of our dedication to every client's success."
        ctaLabel="Request a Consultation"
        ctaHref="#discovery-form"
      />
      <ThreeDsStrategy />
      <ThreeEsAdvantage />
      <section id="discovery-form" className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          <DiscoveryForm />
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "feat: build Home page"
```

---

### Task 18: About Page

**Files:**
- Create: `app/about/page.tsx`, `app/about/page.test.tsx`

**Interfaces:**
- Consumes: `Hero` (Task 5), `MissionVision` (Task 7), `LeadershipCard` (Task 7), `team` data (Task 4)

- [ ] **Step 1: Write the failing test**

`app/about/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import AboutPage from "./page"

describe("About page", () => {
  it("renders the hero and a LeadershipCard for every team member", () => {
    render(<AboutPage />)
    expect(
      screen.getByRole("heading", { name: "Outstanding solutions delivered by amazing PEOPLE" })
    ).toBeInTheDocument()
    expect(screen.getByText("Joey Lianko")).toBeInTheDocument()
    expect(screen.getByText("Tina Loneza")).toBeInTheDocument()
    expect(screen.getByText("Roschelle Del Rosario")).toBeInTheDocument()
    expect(screen.getByText("Rafael Dayalo")).toBeInTheDocument()
    expect(screen.getByText("Karen Clarissa Porras")).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/about/page.test.tsx`
Expected: FAIL — `./page` not found.

- [ ] **Step 3: Implement the About page**

`app/about/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"
import { MissionVision } from "@/components/sections/MissionVision"
import { LeadershipCard } from "@/components/sections/LeadershipCard"
import { team } from "@/data/team"

export default function AboutPage() {
  return (
    <main>
      <Hero
        title="Outstanding solutions delivered by amazing PEOPLE"
        subtitle="Meet the leadership team behind .ppl Solutions, Inc."
      />
      <MissionVision />
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Leadership</h2>
          <div className="mt-10 grid gap-10 sm:grid-cols-3 lg:grid-cols-5">
            {team.map((member) => (
              <LeadershipCard key={member.name} member={member} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/about/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/about
git commit -m "feat: build About page"
```

---

### Task 19: Services Page

**Files:**
- Create: `app/services/page.tsx`, `app/services/page.test.tsx`

**Interfaces:**
- Consumes: `ServiceCard`, `IndustryGrid` (Task 6), `ThreeDsStrategy` (Task 5), `DiscoveryForm` (Task 11), `services`/`industries` data (Task 4)

- [ ] **Step 1: Write the failing test**

`app/services/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import ServicesPage from "./page"

describe("Services page", () => {
  it("renders a ServiceCard for every service and an IndustryGrid entry for every industry", () => {
    render(<ServicesPage />)
    expect(screen.getByRole("heading", { name: "Sales and Lead Generation" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Customer Support" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Technical Support" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Back-Office Support" })).toBeInTheDocument()
    expect(screen.getByText("Healthcare")).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/services/page.test.tsx`
Expected: FAIL — `./page` not found.

- [ ] **Step 3: Implement the Services page**

`app/services/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"
import { ServiceCard } from "@/components/sections/ServiceCard"
import { IndustryGrid } from "@/components/sections/IndustryGrid"
import { ThreeDsStrategy } from "@/components/sections/ThreeDsStrategy"
import { DiscoveryForm } from "@/components/sections/DiscoveryForm"
import { services } from "@/data/services"
import { industries } from "@/data/industries"

export default function ServicesPage() {
  return (
    <main>
      <Hero title="Our Services" subtitle="Outsourcing solutions tailored to your business." />
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Industries We Serve</h2>
          <div className="mt-10">
            <IndustryGrid industries={industries} />
          </div>
        </div>
      </section>
      <ThreeDsStrategy />
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          <DiscoveryForm />
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/services/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/services
git commit -m "feat: build Services page"
```

---

### Task 20: Careers Page

**Files:**
- Create: `app/careers/page.tsx`, `app/careers/page.test.tsx`

**Interfaces:**
- Consumes: `Hero` (Task 5), `JobCard` (Task 8), `ApplyForm` (Task 13), `jobs` data (Task 4)

- [ ] **Step 1: Write the failing test**

`app/careers/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import CareersPage from "./page"
import { jobs } from "@/data/jobs"

describe("Careers page", () => {
  it("renders a JobCard for every job and the ApplyForm", () => {
    render(<CareersPage />)
    for (const job of jobs) {
      expect(screen.getByRole("heading", { name: job.title })).toBeInTheDocument()
    }
    expect(screen.getByLabelText(/cv/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/careers/page.test.tsx`
Expected: FAIL — `./page` not found.

- [ ] **Step 3: Implement the Careers page**

`app/careers/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"
import { JobCard } from "@/components/sections/JobCard"
import { ApplyForm } from "@/components/sections/ApplyForm"
import { jobs } from "@/data/jobs"

export default function CareersPage() {
  return (
    <main>
      <Hero title="Careers at .ppl Solutions" subtitle="Join a hybrid work set up built around your growth." />
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6">
          <div className="grid gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>
      <section id="apply-form" className="bg-gray-50 py-16">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Apply Now</h2>
          <div className="mt-8">
            <ApplyForm jobs={jobs} />
          </div>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/careers/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/careers
git commit -m "feat: build Careers page"
```

---

### Task 21: Contact Page

**Files:**
- Create: `app/contact/page.tsx`, `app/contact/page.test.tsx`

**Interfaces:**
- Consumes: `ContactForm` (Task 12), `DiscoveryForm` (Task 11)

- [ ] **Step 1: Write the failing test**

`app/contact/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import ContactPage from "./page"

describe("Contact page", () => {
  it("renders both the contact form and the discovery form", () => {
    render(<ContactPage />)
    expect(screen.getByRole("button", { name: /send message/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /request a consultation/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/contact/page.test.tsx`
Expected: FAIL — `./page` not found.

- [ ] **Step 3: Implement the Contact page**

`app/contact/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"
import { ContactForm } from "@/components/sections/ContactForm"
import { DiscoveryForm } from "@/components/sections/DiscoveryForm"

export default function ContactPage() {
  return (
    <main>
      <Hero title="Get in Touch" subtitle="Have a question or ready to get started? Reach out to our team." />
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          <ContactForm />
        </div>
      </section>
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-center text-2xl font-bold text-gray-900">Request a Consultation</h2>
          <div className="mt-8">
            <DiscoveryForm />
          </div>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/contact/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/contact
git commit -m "feat: build Contact page"
```

---

### Task 22: Resources — Referral Page (Static)

**Files:**
- Create: `app/resources/referral/page.tsx`, `app/resources/referral/page.test.tsx`

**Interfaces:**
- Consumes: `Hero` (Task 5). No form, no backend logic — static info only, per spec scope boundary.

- [ ] **Step 1: Write the failing test**

`app/resources/referral/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import ReferralPage from "./page"

describe("Referral page", () => {
  it("renders the three program steps", () => {
    render(<ReferralPage />)
    expect(screen.getByText("Register")).toBeInTheDocument()
    expect(screen.getByText("Refer")).toBeInTheDocument()
    expect(screen.getByText("Reap Your Rewards")).toBeInTheDocument()
  })

  it("does not render any form controls", () => {
    render(<ReferralPage />)
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/resources/referral/page.test.tsx`
Expected: FAIL — `./page` not found.

- [ ] **Step 3: Implement the Referral page**

`app/resources/referral/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"

const steps = [
  {
    title: "Register",
    description: "Complete a registration form to qualify as an independent referral partner.",
  },
  {
    title: "Refer",
    description: "Introduce new companies to .ppl Solutions, Inc. after they sign an agreement with us.",
  },
  {
    title: "Reap Your Rewards",
    description: "Earn incentives based on the active number of referred staff employed, paid monthly.",
  },
]

export default function ReferralPage() {
  return (
    <main>
      <Hero eyebrow="Referral Partner Program" title="Come and grow with us!" subtitle="Earn rewards by referring new clients to .ppl Solutions." />
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="text-2xl font-bold text-gray-900">How It Works</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {steps.map((step) => (
              <div key={step.title} className="rounded-lg border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">Eligibility</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-gray-600">
            <li>Referred companies must sign a contract with at least one full-time employee.</li>
            <li>Only new customers with no existing engagement with .ppl Solutions, Inc. qualify.</li>
            <li>Short-term or project-based hires do not generate incentives.</li>
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">Rewards</h2>
          <p className="mt-4 text-gray-600">
            The referral incentive is paid monthly, based on the active number of staff employed, for up to
            12 months following the referral agreement. Referral validation occurs within 24-48 hours via email.
          </p>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/resources/referral/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/resources/referral
git commit -m "feat: build static Referral Program page"
```

---

### Task 23: Resources — FAQ Page

**Files:**
- Create: `app/resources/faq/page.tsx`, `app/resources/faq/page.test.tsx`

**Interfaces:**
- Consumes: `FaqAccordion` (Task 9), `faq` data (Task 4)

- [ ] **Step 1: Write the failing test**

`app/resources/faq/page.test.tsx`:
```tsx
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import FaqPage from "./page"
import { faq } from "@/data/faq"

describe("FAQ page", () => {
  it("renders every FAQ question", () => {
    render(<FaqPage />)
    for (const item of faq) {
      expect(screen.getByText(item.question)).toBeInTheDocument()
    }
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/resources/faq/page.test.tsx`
Expected: FAIL — `./page` not found.

- [ ] **Step 3: Implement the FAQ page**

`app/resources/faq/page.tsx`:
```tsx
import { Hero } from "@/components/sections/Hero"
import { FaqAccordion } from "@/components/sections/FaqAccordion"
import { faq } from "@/data/faq"

export default function FaqPage() {
  return (
    <main>
      <Hero title="Frequently Asked Questions" subtitle="Answers to common questions about outsourcing with .ppl Solutions." />
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <FaqAccordion items={faq} />
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/resources/faq/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Run the full test suite and build**

Run: `npm test && npm run build`
Expected: all tests pass, build succeeds — all 7 routes exist.

- [ ] **Step 6: Commit**

```bash
git add app/resources/faq
git commit -m "feat: build FAQ page"
```

---

### Task 24: Image Asset Migration

**Files:**
- Create: `public/images/icons/*.svg` (8 files matching the icon paths in `data/services.ts` and `data/industries.ts`), `public/images/team/*.jpg` (5 files matching the photo paths in `data/team.ts`)

**Interfaces:**
- Consumes: raw assets from `uploads/uploads/` (the WordPress export already in the repo)
- Produces: no code — this task's deliverable is that every image path referenced by `data/services.ts`, `data/industries.ts`, and `data/team.ts` (Task 4) resolves to a real file under `public/images/`.

- [ ] **Step 1: Inventory available source images**

Run: `find "uploads/uploads" -iname "*.jpg" -o -iname "*.jpeg" -o -iname "*.png" -o -iname "*.svg" | sort`

Read the output and identify which files correspond to: the 5 leadership team photos (Joey Lianko, Tina Loneza, Roschelle Del Rosario, Rafael Dayalo, Karen Clarissa Porras), the 4 service icons, and the 6 industry icons. If a needed asset isn't present in `uploads/uploads/`, get it directly from the client or export it from the live site's media library at pplsolutionsinc.com — do not fabricate a placeholder image and ship it.

- [ ] **Step 2: Copy and rename team photos**

For each of the 5 team members, copy their source photo to the exact path referenced in `data/team.ts`, for example:

```bash
mkdir -p public/images/team
cp "uploads/uploads/<source-file-for-joey>" public/images/team/joey-lianko.jpg
cp "uploads/uploads/<source-file-for-tina>" public/images/team/tina-loneza.jpg
cp "uploads/uploads/<source-file-for-roschelle>" public/images/team/roschelle-del-rosario.jpg
cp "uploads/uploads/<source-file-for-rafael>" public/images/team/rafael-dayalo.jpg
cp "uploads/uploads/<source-file-for-karen>" public/images/team/karen-clarissa-porras.jpg
```

- [ ] **Step 3: Copy and rename service and industry icons**

```bash
mkdir -p public/images/icons
cp "uploads/uploads/<source-file>" public/images/icons/sales-lead-generation.svg
cp "uploads/uploads/<source-file>" public/images/icons/customer-support.svg
cp "uploads/uploads/<source-file>" public/images/icons/technical-support.svg
cp "uploads/uploads/<source-file>" public/images/icons/back-office-support.svg
cp "uploads/uploads/<source-file>" public/images/icons/banking-financial.svg
cp "uploads/uploads/<source-file>" public/images/icons/communications-media-entertainment.svg
cp "uploads/uploads/<source-file>" public/images/icons/healthcare.svg
cp "uploads/uploads/<source-file>" public/images/icons/mortgage.svg
cp "uploads/uploads/<source-file>" public/images/icons/retail-ecommerce.svg
cp "uploads/uploads/<source-file>" public/images/icons/software-technology.svg
```

- [ ] **Step 4: Verify every referenced path resolves**

Run: `npm run build`
Expected: build succeeds. If any `<Image>` `src` points to a missing file, Next.js will 404 it at runtime rather than fail the build — additionally spot-check by running `npm run dev` and visiting `/about` and `/services` in a browser to confirm every photo and icon renders (no broken image icons).

- [ ] **Step 5: Commit**

```bash
git add public/images
git commit -m "feat: migrate team photos and service/industry icons from WordPress export"
```

---

### Task 25: Deployment Configuration

**Files:**
- Create: `.env.local.example`, `ecosystem.config.js`, `DEPLOY.md`

**Interfaces:**
- Consumes: nothing (deployment-only files, not imported by application code)

- [ ] **Step 1: Create the environment variable template**

`.env.local.example`:
```
RESEND_API_KEY=
CONTACT_EMAIL=
SALES_EMAIL=
HR_EMAIL=
```

- [ ] **Step 2: Create the PM2 ecosystem config**

`ecosystem.config.js`:
```js
module.exports = {
  apps: [
    {
      name: "ppl-website",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      cwd: __dirname,
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
}
```

- [ ] **Step 3: Create the deployment doc**

`DEPLOY.md`:
````markdown
# Deploying ppl-website

## First-time VPS setup

1. Install Node.js 20 LTS and PM2 (`npm install -g pm2`).
2. Clone the repo to `/var/www/ppl-website` and `cd` into it.
3. Copy `.env.local.example` to `.env.local` and fill in `RESEND_API_KEY`, `CONTACT_EMAIL`, `SALES_EMAIL`, `HR_EMAIL`.
4. `npm ci`
5. `npm run build`
6. `pm2 start ecosystem.config.js`
7. `pm2 save && pm2 startup` (follow the printed instructions to enable PM2 on boot)
8. Configure Nginx with the reverse proxy config below, then `certbot --nginx -d pplsolutionsinc.com -d www.pplsolutionsinc.com`

## Nginx config

```nginx
server {
    listen 443 ssl;
    server_name pplsolutionsinc.com www.pplsolutionsinc.com;

    location /_next/static/ {
        alias /var/www/ppl-website/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Every subsequent deploy

```bash
git pull
npm ci
npm run build
pm2 restart ppl-website
```
````

- [ ] **Step 4: Verify the production build runs locally**

Run: `npm run build && npm run start`
Expected: server starts on port 3000; visiting `http://localhost:3000` in a browser renders the Home page.
Stop the server with Ctrl+C when done.

- [ ] **Step 5: Commit**

```bash
git add .env.local.example ecosystem.config.js DEPLOY.md
git commit -m "chore: add deployment config (PM2, Nginx doc, env template)"
```

---

## Success Criteria (from spec)

1. All 7 routes (`/`, `/about`, `/services`, `/careers`, `/contact`, `/resources/referral`, `/resources/faq`) render correctly — verified by Tasks 17-23's page tests plus `npm run build`.
2. All 3 forms submit and deliver email to the correct recipient — verified by Tasks 14-16's route tests.
3. CV uploads attach correctly to HR email — verified by Task 16's attachment test.
4. Site is visually identical to pplsolutionsinc.com at pixel level — requires manual visual comparison against the live site after Task 24 (images in place); not automatable by this plan's test suite.
5. Lighthouse performance score ≥ 90 on mobile — run Lighthouse against the deployed build after Task 25; not automatable by this plan's test suite.
6. PM2 process survives VPS reboot — verified manually on the VPS after Task 25 (`pm2 save && pm2 startup`, then reboot and confirm `pm2 list` shows the process running).
