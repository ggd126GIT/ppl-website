# Pre-Launch Content Refresh — Design Spec

**Date:** 2026-07-08
**Deadline:** Site must be launch-ready by 2026-07-19 (11 days from spec date)
**Status:** Approved by user, ready for implementation planning

## Context

User supplied a list of 10 update items needed before launch. Given the tight
timeline, the list was triaged into a launch-blocking Phase 1 (this spec) and
explicitly deferred items (see "Out of scope" below). Two items ("Add:
Resources - Blogs, Client Testimonials") are net-new features with open design
questions and were deliberately held back to be brainstormed as their own
spec later — they're stretch goals allowed to slip past the 19th without
blocking the rest of the site from shipping on time.

## In scope (Phase 1 — launch blocking)

### 1. Remove Referral Program
- Delete `app/resources/referral/page.tsx` and `app/resources/referral/page.test.tsx` entirely.
- Remove the Footer link at `components/layout/Footer.tsx` (currently lines 15-16, "Referral Program" → `/resources/referral`).
- No redirect — the old URL should 404 normally. Not indexed heavily enough to warrant a redirect per user's explicit choice.

### 2. Job postings re-sync
- WebFetch the live `pplsolutionsinc.com/careers` page.
- Diff against the current 4 listings in `data/jobs.ts` (Network Administrator, DBA — SQL Server Administrator, German-Speakers Helpdesk, AutoSys Administrator, captured 2026-07-05).
- Add any new postings, remove any that have closed, and refresh duty descriptions / posted / closes dates to match what's currently live.
- Keep the existing `Job` data shape (`data/jobs.ts`) and `JobCard` component as-is — this is a data-only refresh.

### 3. Mission / Vision / Values re-sync
- WebFetch the live `pplsolutionsinc.com/about` page.
- Replace the hardcoded Mission paragraph, Vision paragraph, and the 7-item Core Values list (title + description each) in `components/sections/MissionVision.tsx` with whatever is currently live.
- Layout/structure of the component is unchanged — this is a copy-only refresh. If the live site has a different number of core values than 7, match that count exactly rather than preserving 7.

### 4. Services offerings copy refresh
- WebFetch the live `pplsolutionsinc.com/services` page.
- Refresh the 4 `description` fields in `data/services.ts` (Sales and Lead Generation, Customer Support, Technical Support, Back-Office Support) to match current live wording.
- Do not add, remove, or rename services, and do not change `id` or `icon` fields — those stay stable since other code/tests may reference them.

### 5. FAQ visual polish
- Redesign `components/sections/FaqAccordion.tsx` presentation only:
  - Each Q&A becomes a rounded card (border + subtle shadow), with a hover highlight state.
  - Replace the current `+` glyph (that rotates 45° into an "x") with a chevron icon that rotates on open/close instead.
  - Use the site's existing brand colors (purple `#9352a1`/`#a945cc`, orange `#fd9224`, gold `#ffc82b`) and Work Sans font already established elsewhere in the codebase.
- Explicitly do NOT change the open/close mechanics: answers still mount only when open and fully unmount when closed (existing tests assert this — do not touch that behavior, this is a styling-only pass).
- No content changes — `data/faq.ts` is untouched by this item.

### 6. Cookie consent banner
- New component, e.g. `components/CookieBanner.tsx`:
  - Fixed-position banner (bottom of viewport), brand-styled to match the rest of the site.
  - Short consent message + a single "Accept" button (no reject/manage-preferences option — the site doesn't currently set analytics/marketing cookies, so granular consent isn't needed).
  - On accept, persist the choice to `localStorage` (e.g. a `cookie-consent-accepted` key) so the banner does not reappear on subsequent visits.
  - Mount once in `app/layout.tsx` so it appears sitewide, on first visit only.
- Built test-first like the rest of the codebase. jsdom (the test environment) has real `localStorage` support, so no environment workaround is needed here (unlike the `IntersectionObserver`/`matchMedia` gaps hit during the earlier landing-page work — see [[ppl-website-revamp-status]]).
- This replaces whatever cookie popup currently exists on the live WordPress site; no need to visually match the old one, just make it look professional and on-brand.

## Out of scope (explicitly deferred)

- **Hero/stock photo replacement** — the 7 existing hero images (pulled from the live site in an earlier pass) stay as-is. Real, actual `.ppl` photos need to come from the client (a photo shoot or supplied files); this is deferred to a post-launch pass once those are available. Not a blocker for July 19.
- **"Client-Managed Model"** — undefined pending further internal discussion on the client's side about what this concept even is (new service line vs. standalone page vs. something else). Revisit once the client has clarified.
- **Resources: Blog** — net-new feature, needs its own brainstorming pass (static content vs. something more dynamic, authoring workflow, etc.). Stretch goal, may land after the 19th.
- **Resources: Client Testimonials** — net-new feature, needs its own brainstorming pass (how many, real quotes vs. placeholder, source/collection process). Stretch goal, may land after the 19th.

## Testing approach

Consistent with the rest of the codebase (Vitest + Testing Library):
- Referral removal: verify the route 404s (or is simply absent) and no test references it; Footer test updated to not expect the link.
- Jobs/Mission-Vision/Services: existing data-shape tests (`data/jobs.test.ts`, `data/services.test.ts`) continue to pass against refreshed content; no new test framework needed since these are content-only changes to already-tested data shapes.
- FAQ: existing `FaqAccordion.test.tsx` behavioral assertions (mount/unmount, `aria-expanded`) must continue to pass; add/adjust only what's needed to reflect new markup (e.g. chevron element) without changing the tested behavior.
- Cookie banner: new test file covering initial render, accept-and-dismiss, and persistence (re-render / reload shows it stays dismissed).

## Verification before calling Phase 1 done

- Full test suite green.
- Clean `npm run build`.
- Manual pass: dev server up, all 7 remaining routes return 200, cookie banner visually confirmed dismissing and staying dismissed, FAQ card styling visually confirmed, referral link confirmed gone from Footer and route confirmed 404.
