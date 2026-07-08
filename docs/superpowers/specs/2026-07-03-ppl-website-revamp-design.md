# PPL Solutions Website Revamp — Design Spec

**Date:** 2026-07-03
**Status:** Approved

## Overview

Migrate pplsolutionsinc.com from WordPress to a clean Next.js codebase. The visual design and content remain identical to the current site. The goal is full ownership of the code, no WordPress dependency, and a maintainable component-driven architecture.

---

## Tech Stack

| Concern | Choice | Rationale |
|---------|--------|-----------|
| Framework | Next.js 14 (App Router) | Industry standard, great ecosystem, TypeScript-first |
| Language | TypeScript | Type safety across components and data files |
| Styling | Tailwind CSS | Utility-first, no extra CSS files to maintain |
| Email | Resend | Simple API for transactional email from API routes |
| Deployment | VPS + PM2 + Nginx | User already has a server; no new hosting service needed |

---

## Architecture

### Approach: Component-Driven Rebuild

Pages are composed from reusable section components. Content lives in typed TypeScript data files. No CMS — a developer edits and deploys updates via `git pull → npm run build → pm2 restart`.

### Project Structure

```
/
├── app/
│   ├── layout.tsx              ← root layout: Navbar + Footer
│   ├── page.tsx                ← Home
│   ├── about/page.tsx
│   ├── services/page.tsx
│   ├── careers/page.tsx
│   ├── resources/
│   │   ├── referral/page.tsx
│   │   └── faq/page.tsx
│   ├── contact/page.tsx
│   └── api/
│       ├── contact/route.ts    ← contact form → email
│       ├── discovery/route.ts  ← discovery form → email
│       └── apply/route.ts      ← job application + CV → email
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── ui/                     ← primitive components
│   │   ├── Button.tsx
│   │   └── SectionHeader.tsx
│   └── sections/               ← page-level section components
│       ├── Hero.tsx
│       ├── ThreeDsStrategy.tsx
│       ├── ThreeEsAdvantage.tsx
│       ├── ServiceCard.tsx
│       ├── IndustryGrid.tsx
│       ├── MissionVision.tsx
│       ├── LeadershipCard.tsx
│       ├── JobCard.tsx
│       ├── FaqAccordion.tsx
│       ├── DiscoveryForm.tsx
│       ├── ContactForm.tsx
│       └── ApplyForm.tsx
├── data/
│   ├── services.ts
│   ├── industries.ts
│   ├── team.ts
│   ├── jobs.ts
│   └── faq.ts
└── public/
    └── images/
        ├── team/
        └── icons/
```

---

## Pages

### Home (`/`)
- **Hero** — tagline "Power your business with .ppl", subtext, CTA button
- **ThreeDsStrategy** — Discover · Design · Deliver cards
- **ThreeEsAdvantage** — Economical · Efficient & Effective · Evolving & Elevating
- **DiscoveryForm** — consultation intake form

### About (`/about`)
- **Hero** — "Outstanding solutions delivered by amazing PEOPLE"
- **MissionVision** — mission statement, vision, core values (respect, collaboration, innovation, customer focus, excellence, agility, integrity)
- **LeadershipCard ×5** — Joey Lianko (COO/Co-founder), Tina Loneza (CPO/Co-founder), Roschelle Del Rosario (Head of WFM & BI), Rafael Dayalo (Head of Technology), Karen Clarissa Porras (Project Manager)

### Services (`/services`)
- **ServiceCard ×4** — Sales & Lead Generation, Customer Support, Technical Support, Back-Office Support
- **IndustryGrid** — Banking & Financial, Communications/Media/Entertainment, Healthcare, Mortgage, Retail/eCommerce, Software & Technology
- **ThreeDsStrategy** — reused component
- **DiscoveryForm** — reused component

### Careers (`/careers`)
- **Hero** — "Hybrid work set up" image
- **JobCard ×N** — rendered from `data/jobs.ts`; each card shows title, mode, posted date, closing date, description
- **ApplyForm** — name, email, position (dropdown), CV upload (PDF/DOCX/DOC/JPG/PNG, max 2MB)

### Contact (`/contact`)
- **ContactForm** — first name, last name, company name, designation, email, phone, message
- **DiscoveryForm** — reused component

### Resources — Referral (`/resources/referral`)
- Static info page describing the referral program (how it works, eligibility, rewards)
- No form or backend logic — any submission functionality is out of scope for this phase

### Resources — FAQ (`/resources/faq`)
- **FaqAccordion** — rendered from `data/faq.ts`

---

## Data Layer

All content is hardcoded in TypeScript data files. No database, no CMS.

```ts
// data/jobs.ts
export interface Job {
  id: string
  title: string
  mode: "Hybrid" | "Remote" | "On-site"
  posted: string      // ISO date
  closes?: string     // ISO date, optional
  description: string
}
export const jobs: Job[] = [ ... ]

// data/team.ts
export interface TeamMember {
  name: string
  role: string
  photo: string       // path under /public/images/team/
}
export const team: TeamMember[] = [ ... ]

// data/services.ts — { id, title, description, icon }
// data/industries.ts — { id, name, icon }
// data/faq.ts — { question, answer }[]
```

---

## Forms & API Routes

| Form | Route | Method | Email recipient |
|------|-------|--------|----------------|
| Contact form | `/api/contact` | POST | `CONTACT_EMAIL` |
| Discovery/outsourcing form | `/api/discovery` | POST | `SALES_EMAIL` |
| Job application + CV upload | `/api/apply` | POST (multipart) | `HR_EMAIL` |

All routes validate input server-side before sending. CV files are attached directly to the HR email via Resend's attachment API (max 2MB enforced on both client and server).

**Environment variables (`.env.local` on VPS):**
```
RESEND_API_KEY=
CONTACT_EMAIL=
SALES_EMAIL=
HR_EMAIL=
```

---

## Deployment

**Server stack:** Nginx (reverse proxy + SSL) → PM2 → `next start` on port 3000.

**Deploy process:**
```bash
git pull
npm ci
npm run build
pm2 restart ppl-website
```

**Nginx config (abbreviated):**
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

SSL via Certbot (`certbot --nginx`). PM2 configured with `pm2 save && pm2 startup` to survive reboots.

---

## Scope Boundaries

- **In scope:** All current pages and sections (Home, About, Services, Careers, Contact, Resources/Referral/FAQ), all 3 forms, same visual design
- **Out of scope:** Login/My Account functionality, Referral Program form/backend logic (referral page is static info only), cookie consent management (can add a lightweight package later), any new features not on the current site
- **Content migration:** All text content is sourced from the current live site. Images and media assets (team photos, service icons, industry icons, logo) come from the client-provided uploads folder, which will be placed into `public/images/` at the start of the build

---

## Success Criteria

1. All 7 routes (`/`, `/about`, `/services`, `/careers`, `/contact`, `/resources/referral`, `/resources/faq`) render correctly
2. All 3 forms submit and deliver email to the correct recipient
3. CV uploads attach correctly to HR email
4. Site is visually identical to pplsolutionsinc.com at pixel level
5. Lighthouse performance score ≥ 90 on mobile
6. PM2 process survives VPS reboot


PPL-SDD-TASK8-INFLIGHT-2026-07-03
KEYWORD

● Checkpoint saved: PPL-SDD-TASK20-INFLIGHT-2026-07-04. Continuing to wait on Task 20's
  implementer.

   PPL-SDD-TASK24-INFLIGHT-2026-07-05

   PPL-SITE-CONTENT-COMPLETE-2026-07-05

   PPL-SCREENSHOT-INFLIGHT-2026-07-06

   PPL-LANDING-DESIGN-APPROVED-2026-07-07