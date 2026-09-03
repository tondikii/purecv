# AGENTS.md — Prosume

> **Scope:** This file is the operating contract for every agent (human or AI) working in this repository. Read it before any task. `TASKS.md` is the execution source of truth for the build phase — this file defines _how_ to execute.

---

## 0. Non-Negotiable Privacy Constraint

> **Prosume makes zero network requests beyond loading static assets.**

User resume data (name, work history, entire resume) **never leaves the device**. It lives exclusively in browser storage (IndexedDB via Dexie.js). No fetch/XHR/WebSocket to any API, no analytics beacon, no LLM call, no telemetry, no CDN-hosted font/runtime that phones home at runtime, no error-reporting service that ships payload content.

**Rules for every agent, every task, every turn:**

1. Do not add any dependency or code path that issues a network request with user data or derived content. If a library requires a remote API key or remote endpoint to function, it is disallowed.
2. Verify with the Network tab mental model: after initial static-asset load, the Network panel must stay idle during form input, autosave, preview, and export. Treat any violation as a P0 bug.
3. AI-generated bullet points (`NR-01` in `PRD.md:101`) are explicitly out of scope for MVP precisely because they would violate this constraint. Do not reintroduce them, even as an "optional" call. Phase 2 opt-in with user-supplied key is not MVP work.
4. If a convenient library (fonts, icons, PDF helpers, validation) would add a runtime network call, vendor it locally or choose an alternative that is fully offline.
5. Reviewers must flag any `fetch`, `axios`, `XMLHttpRequest`, `navigator.sendBeacon`, `WebSocket`, `EventSource`, or dynamic `import()` from a remote URL that is not a static asset bundled at build time.

This constraint is the product's core trust claim (`PRD.md:114`). Do not quietly violate it for convenience.

---

## 1. Project Overview

**Prosume** — privacy-first, offline-first resume builder. Client-side React PWA, no backend, no account. A first-time visitor goes from blank page to downloaded ATS-safe PDF in under five minutes, entirely offline after first load (`PRD.md:7`, `PRD.md:51-53`).

**Personas:** Lina (recent grad, high-volume ATS applications), Duta (dev, multiple tailored resume variants), Sarah (freelancer, mobile quick-CV) — `PRD.md:29-33`.

**Demo data geography (locked):** Neutral-global profile (not Indonesia-specific). English UI is default; Indonesian toggle is should-have `SR-03`, not MVP. Keep sample resume globally relatable.

**Footer credit (locked):** "Made with Prosume" in exported PDF footer is **opt-in, off by default**. Controlled by an explicit user toggle; never enabled silently. Aligns with privacy/trust positioning.

---

## 2. Locked Tech Stack

Resolved from `PRD.md:11` and `PRD.md:14` open questions. Every subsequent task assumes this stack — do not re-litigate mid-build.

| Layer                | Choice                                                                | Notes                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Framework**        | React + TypeScript + Vite (SPA)                                       | Strict TS, SPA mode, no SSR. Leverages React/RN experience per PRD.                                                                                                                                                                                                                                                                                                                        |
| **State management** | Zustand                                                               | Lightweight, minimal boilerplate, drives autosave-on-change. One store per domain slice (`resume`, `ui`).                                                                                                                                                                                                                                                                                  |
| **Styling**          | Tailwind CSS                                                          | Utility-first. No CSS-in-JS runtime that affects print fidelity.                                                                                                                                                                                                                                                                                                                           |
| **Persistence**      | IndexedDB via Dexie.js                                                | Cleaner API than raw IndexedDB. Single DB `prosume`, versioned with explicit migrations. Autosave on every keystroke (`FR-02`).                                                                                                                                                                                                                                                            |
| **PDF export**       | `@react-pdf/renderer`                                                 | **Locked decision for `FR-05`.** Purpose-built PDF render tree with embedded fonts and deterministic A4 pagination. Screen preview and PDF use **two render trees** (DOM preview vs `@react-pdf` tree) — this is deliberate. Do not use `html2canvas`/`jsPDF` raster path or `react-to-print` as the primary export. `window.print` (`SR-04`) may be added later as a secondary path only. |
| **PWA / Offline**    | `vite-plugin-pwa` (Workbox)                                           | Service worker precaches shell + assets; app fully functional offline after first load (`PRD.md:113`).                                                                                                                                                                                                                                                                                     |
| **Testing**          | Vitest + Testing Library (unit/component) + Playwright (E2E)          | Unit: data validation/serialization, template rendering. E2E: full create-to-export flow (`PRD.md:117`).                                                                                                                                                                                                                                                                                   |
| **Hosting**          | Static host (Vercel / Netlify / GitHub Pages)                         | No backend. Build output is static assets only.                                                                                                                                                                                                                                                                                                                                            |
| **Fonts**            | Locally vendored (e.g. Inter / JetBrains Mono or equivalent OFL font) | No Google Fonts runtime request. Subset and bundle at build time for both DOM and `@react-pdf` embedded fonts.                                                                                                                                                                                                                                                                             |
| **Icons**            | Locally vendored SVG (e.g. lucide-react or heroicons, bundled)        | No CDN icon font.                                                                                                                                                                                                                                                                                                                                                                          |
| **Lint / Format**    | ESLint (flat config, `typescript-eslint`) + Prettier                  | Run on pre-commit.                                                                                                                                                                                                                                                                                                                                                                         |

**Do not introduce:** Next.js/SSR, Redux/MobX, Firebase/Supabase, any LLM SDK, any analytics SDK that sends data off-device, any runtime CDN dependency.

---

## 3. Project Structure and Folder Conventions

```
/
├── AGENTS.md
├── PRD.md
├── TASKS.md                 # execution source of truth (Step 5)
├── index.html
├── public/
│   ├── favicon.ico
│   ├── og-image.png
│   ├── robots.txt           # SEO: crawlable static, disallow /builder if needed
│   ├── sitemap.xml          # SEO: single URL (/) for SPA static host
│   ├── fonts/               # vendored font files (woff2)
│   └── icons/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx       # SPA routes: / (landing), /builder
│   │   └── providers.tsx    # Zustand, error boundary, etc.
│   ├── features/
│   │   ├── landing/         # hero, sections, SEO metadata
│   │   ├── builder/         # form sidebar + preview orchestrator
│   │   ├── resume-form/     # section components: PersonalInfo, Summary, Experience, Education, Skills, Languages, Projects
│   │   └── export/          # PDF trigger, JSON import/export
│   ├── templates/
│   │   ├── types.ts         # shared ResumeData -> template props contract
│   │   ├── ats-clean/       # ATS Clean template (DOM preview + @react-pdf tree)
│   │   │   ├── AtsCleanPreview.tsx
│   │   │   └── AtsCleanPdf.tsx
│   │   ├── modern/
│   │   │   ├── ModernPreview.tsx
│   │   │   └── ModernPdf.tsx
│   │   └── minimal/
│   │       ├── MinimalPreview.tsx
│   │       └── MinimalPdf.tsx
│   ├── stores/
│   │   ├── resumeStore.ts   # Zustand: resume data + autosave wiring
│   │   └── uiStore.ts       # template selection, preview tab, dark mode (SR-02)
│   ├── lib/
│   │   ├── db.ts            # Dexie instance, schema, migrations
│   │   ├── schema.ts        # Zod (or equivalent) validation for ResumeData
│   │   ├── pdf.ts           # @react-pdf helpers, A4 pagination rules, font registration
│   │   └── seo.ts           # single source for title, meta description, canonical, OG/Twitter, JSON-LD
│   ├── components/
│   │   └── ui/              # shared primitives: Button, Input, Textarea, Section, etc.
│   ├── hooks/
│   ├── styles/
│   │   └── globals.css      # Tailwind directives, print CSS if SR-04 added
│   ├── data/
│   │   └── demoResume.ts    # neutral-global sample resume (FR-06)
│   └── types/
│       └── resume.ts        # canonical ResumeData type
├── tests/
│   ├── unit/
│   └── e2e/                 # Playwright specs (create-to-export flow)
├── .opencode/               # opencode config, skills, subagents (if applicable)
└── vite.config.ts           # includes vite-plugin-pwa setup
```

**Conventions:**

- Keep feature code colocated: component + its test + its stories (if any) live together.
- `templates/` — each template owns _both_ its DOM preview and its `@react-pdf` PDF tree, sharing a single prop contract from `templates/types.ts`. Do not drift the two trees' data shapes.
- `lib/db.ts` is the **only** place that touches Dexie/IndexedDB. Stores call it; components never import Dexie directly.
- `data/demoResume.ts` is the single source for FR-06 demo data. Keep it realistic and human (see copywriting skill).
- Static assets that must work offline (fonts, og-image, manifest icons) live under `public/` and are precached by the service worker — verify in `vite.config.ts`.

---

## 4. Coding Standards

### 4.1 Naming

- **Files:** `kebab-case.tsx` for components (`ats-clean-preview.tsx`), `kebab-case.ts` for utilities/stores. Exception: `App.tsx`, `main.tsx` at app root.
- **Components:** `PascalCase` (`AtsCleanPreview`, `ExperienceSection`). One component per file, default export discouraged — use named exports.
- **Hooks:** `camelCase` starting with `use` (`useAutosave`, `useResumeStore`).
- **Stores/slices:** `camelCase` with `Store` suffix (`resumeStore`, `uiStore`). Zustand selectors are `useResumeStore(s => s.field)`.
- **Types/interfaces:** `PascalCase` (`ResumeData`, `ExperienceEntry`). Prefer `type` for unions, `interface` for extensible objects.
- **Constants:** `SCREAMING_SNAKE` for true constants, `camelCase` for config objects.
- **CSS classes:** Tailwind utilities only; no custom class naming beyond Tailwind. If extraction needed, use `@apply` sparingly in `globals.css`.

### 4.2 Component Structure

```tsx
// 1. imports: external -> internal -> types -> styles
// 2. types/props interface
// 3. component
// 4. no default export; named export only
```

- Keep components small and focused. If a form section exceeds ~150 lines, split subcomponents.
- Controlled inputs bound to Zustand store; debounce only where needed for performance (autosave is immediate per `FR-02`, but persist can be debounced ~300ms internally — UI must not lag).
- Accessibility is not optional: every `<input>` has an associated `<label>`, contrast ≥4.5:1, keyboard reachable. See `PRD.md:116` and the `a11y` skill.

### 4.3 Commit Messages

Conventional Commits. Format:

```
<type>(<scope>): <short imperative summary>

[optional body]
```

- Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `build`, `ci`.
- Scope: feature area (`builder`, `templates`, `pdf`, `pwa`, `landing`, `db`, `a11y`).
- Example: `feat(templates): add Modern template PDF tree with skill bars`
- One logical change per commit. No `WIP` commits on main.

### 4.4 Tests-Must-Pass Rule

> **A task is not done until its acceptance criteria are met _and_ all relevant tests pass.**

- Unit/component tests: `vitest run` must be green.
- E2E (when applicable): `playwright test` must be green for the create-to-export flow.
- If a task adds behavior, it adds or updates a test that would fail without the behavior. No "implemented, tests TODO" — that is not done.
- Reviewers reject PRs/tasks where tests are missing or failing, even if the feature "looks right" manually.
- For template/PDF work: include at least one snapshot or assertion that the PDF tree renders without throwing for empty, minimal, and full `ResumeData`.

### 4.5 TypeScript

- `strict: true`. No `any` without justification comment. Prefer `unknown` + narrowing.
- Validate external data (JSON import, Dexie reads, demo data) with Zod at the boundary (`lib/schema.ts`).

---

## 5. Data Model Sketch (Canonical)

Authoritative shape lives in `src/types/resume.ts` and is validated by `src/lib/schema.ts`. Sketch:

```ts
type ResumeData = {
  personalInfo: {
    name: string
    title: string
    email: string
    phone: string
    location: string
    website: string
  }
  summary: string
  experience: Array<{
    id: string
    role: string
    company: string
    startDate: string
    endDate: string
    bullets: string[]
  }>
  education: Array<{
    id: string
    degree: string
    institution: string
    startDate: string
    endDate: string
    bullets: string[]
  }>
  skills: Array<{ id: string; name: string; category: string; level: number }> // category e.g. "Frameworks"; level 1-5 shown only in Modern
  languages: Array<{ id: string; name: string; proficiency: string }>
  projects: Array<{ id: string; name: string; link: string; description: string }>
  meta: {
    templateId: 'ats-clean' | 'minimal' | 'modern' // picker order: ATS Clean, Minimal, Modern
    updatedAt: string
    showMadeWithProsume: boolean
  }
}
```

- All list entries have stable `id` (nanoid/uuid) for reordering (`SR-01`).
- Dates are ISO strings (YYYY-MM) for neutral formatting (`PRD.md:45`). Form inputs use `type="month"`.
- Skills are grouped by `category` (e.g. "Frameworks", "Databases") via `groupSkills` in `templates/types.ts`. Level is only displayed in the Modern template and its form badge.
- Dexie schema versions must be additive; never destructive without a migration. See `lib/db.ts` and the `dexie-migrations` skill.

---

## 6. Template Contracts

Three templates, locked visual direction:

| ID          | Name      | One-line direction (locked)                                                                                                                                                                                                |
| ----------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ats-clean` | ATS Clean | Single-column, no graphics/color, generous whitespace, parser-safe headings and bullet lists. Built to pass ATS parsers — no tables, no text-in-image, no skill bars.                                                      |
| `modern`    | Modern    | Accent color + skill bars, strong header (name/title/contact row), two-zone layout (main column for experience/education, subtle sidebar or header accent for skills/languages). Still ATS-readable but visually distinct. |
| `minimal`   | Minimal   | Single-column, monochrome, typographic hierarchy only (size/weight/spacing). No color, no bars, no icons. Quiet and editorial.                                                                                             |

Each template implements **two components** sharing one prop type (`ResumeData`):

- `*Preview.tsx` — DOM node for live preview (`FR-03`), styled with Tailwind, rendered on a **fixed A4 paper (210×297mm)** using the same `pt`-based type scale and spacing as the PDF so the two trees match visually.
- `*Pdf.tsx` — `@react-pdf/renderer` tree for export (`FR-05`), with locally registered fonts, A4 page, explicit pagination rule (single page if fits; otherwise paginate cleanly — no orphaned headings or clipped bullets).

Do not let preview and PDF drift in content coverage or typography — every field rendered in one must appear in the other, with matching sizes (`text-[9pt]` ↔ `fontSize: 9`), spacing, and fonts.

---

## 7. PDF Export Rules (`FR-05`, `@react-pdf/renderer`)

- Page size: A4, margins ~15–20mm.
- Fonts embedded via `@react-pdf/renderer` `Font.register` from locally vendored files. No remote font fetch at PDF generation time.
- Pagination: if resume exceeds one A4 page, paginate with sensible breaks (avoid splitting an experience entry across pages if possible; never orphan a section heading at page bottom). Single-page resumes must not show a blank second page.
- One-click download: button triggers `pdf(<Document />).toBlob()` → `URL.createObjectURL` → anchor download. No server round-trip.
- The `showMadeWithProsume` flag (opt-in, default false) controls a small footer credit. When enabled, render discreetly at page bottom; when disabled, render nothing.
- Test with empty, minimal, and maximal `ResumeData` (10+ experience entries) — `PRD.md:111`.

---

## 8. PWA / Offline Rules

- `vite-plugin-pwa` with `registerType: 'autoUpdate'`, precache of shell, fonts, icons, and built JS/CSS.
- After first load, the app must function fully offline: form, autosave, preview, template switch, PDF export, JSON import/export. Verify by loading once, then going offline in DevTools and exercising every flow.
- Manifest: `name: "Prosume"`, `display: "standalone"`, theme/background colors matching Tailwind config, icons for Android/iOS installability (`PRD.md:115`).
- Do not cache user data in the service worker — only static assets. User data stays in IndexedDB.

---

## 9. Accessibility, Performance, and SEO Budgets

- **A11y (`PRD.md:116`):** 4.5:1 contrast minimum, full keyboard navigation, labeled form fields, focus visible, semantic headings. Test with keyboard-only pass and axe (or equivalent) in CI.
- **Perf (`PRD.md:111`):** First load <2s on static host; form input with 10+ experience entries has no perceptible lag. Avoid large synchronous work on keystroke; autosave is async and debounced at the persistence layer only.
- **SEO — landing is the _only_ indexable surface (`PRD.md:110-118`):** Prosume must be findable by keyword search ("free resume builder", "ATS resume builder", "offline resume builder", "resume builder no account", "privacy resume builder"). This is an MVP requirement, not polish. Rules:
  - **Single source of truth:** `src/lib/seo.ts` owns `<title>`, `<meta name="description">`, `<link rel="canonical">`, OG (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`), Twitter card (`twitter:card`, `twitter:title`, etc.), and JSON-LD (`SoftwareApplication` / `WebApplication` with `offers: free`, `featureList: offline/privacy/no-account`). Every route that renders `<head>` reads from this file — no scattered strings.
  - **Landing (`/`) indexed; builder (`/builder`) not indexed:** `<meta name="robots" content="index, follow">` on `/`, `<meta name="robots" content="noindex, nofollow">` on `/builder`. `public/robots.txt` allows `/`, disallows `/builder` if host respects it. `public/sitemap.xml` lists exactly one URL — the canonical landing URL — so crawlers don't waste budget on SPA fragments.
  - **Keyword-targeted copy (use the copywriting skill):** `<title>` 50–60 chars, includes primary keyword near front (e.g. "Prosume — Free, Offline Resume Builder That Stays on Your Device"). `<meta description>` 140–160 chars, includes 1–2 secondary keywords naturally, benefit-led, no cliché. One `<h1>` per landing, matching title intent. H2s use human phrasing that also covers search intent ("ATS-ready templates", "Works offline, no account needed").
  - **OG/Twitter + assets:** `public/og-image.png` is 1200×630, precached by service worker but also available as static URL for scrapers. Alt text on every image. Favicon/manifest icons don't block rendering.
  - **Semantic & technical:** Proper heading hierarchy (`h1`→`h2`→`h3`), descriptive anchor text, `lang="en"` on `<html>`, `viewport` meta, canonical absolute URL matching hosting domain, no hash-only routing for landing (use `BrowserRouter` with static fallback rewrite). Perf budget (<2s) directly helps Core Web Vitals/Lighthouse SEO score — keep landing JS lean, defer builder chunk.
  - **Verification checklist (run before marking SEO done):** Lighthouse SEO ≥95, `view-source:` shows title/description/canonical/OG without JS, `curl /sitemap.xml` and `curl /robots.txt` return 200 with correct content, `noindex` on `/builder` verified, social preview tested (e.g. opengraph.xyz), no `fetch`-based head injection that breaks crawler snapshot. Add unit test for `seo.ts` exports and a Playwright assertion for head tags on `/`.

---

## 10. Copy and Content

All user-facing text — landing hero/sections, empty states, tooltips, button labels, error messages, and demo resume content — must go through the **copywriting** skill. No generic SaaS clichés. See `.opencode/skills/copywriting/SKILL.md` (Step 3). The copywriter subagent is wired to that skill for any landing or microcopy task.

Demo resume (`data/demoResume.ts`) must read like a real person's resume: specific achievements with numbers, natural phrasing, contractions where spoken, varied sentence rhythm. Not placeholder lorem or "Experienced professional seeking..." filler.

---

## 11. TASKS.md Is the Execution Source of Truth

Once `TASKS.md` is written (Step 5), it is the **only** ordered list of work for the build phase. Agents must:

- Execute tasks in dependency order, respecting phase-boundary checkpoints (do not proceed past a checkpoint without explicit go-ahead).
- Not invent, skip, or reorder tasks without updating `TASKS.md` and getting confirmation.
- Mark a task done only when its acceptance criteria and the tests-must-pass rule (`4.4`) are satisfied.

If `TASKS.md` and this file conflict on process, `TASKS.md` controls _what_ to build and _when_; this file controls _how_ to build it.

---

## 12. Agent Workflow

1. Pick the next unblocked task from `TASKS.md`.
2. Read relevant PRD section and this file's constraints for that area.
3. Implement with tests alongside (not after).
4. Run `vitest` (and `playwright` if E2E-relevant) locally; fix failures before marking done.
5. Verify no network violation (search for `fetch`/`axios`/`WebSocket`/`sendBeacon` if you touched data/export code).
6. Commit with Conventional Commits message referencing task ID (e.g. `feat(builder): add autosave wiring [T-08]`).

---

## 13. Out-of-Scope Guardrails (Do Not Build)

These are explicitly deferred (`PRD.md:99-107`) — do not implement in MVP even if trivial:

- AI-generated bullets (`NR-01`)
- Accounts / multi-device sync (`NR-02`)
- Job-posting template recommendations (`NR-03`)
- More than 3 templates (`NR-04`)

Should-haves `SR-01`–`SR-04` are included in `TASKS.md` only where they realistically fit without risking must-haves. If time-constrained, cut should-haves before must-haves.

---

_Last updated: 2026-08-25 — Stack locked after Step 1 review (PDF: @react-pdf/renderer, templates as above, demo neutral-global, footer opt-in)._
