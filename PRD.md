# PRD — Prosume

### A privacy-first, offline-first resume builder

---

## 1. Overview

**Product name:** Prosume

**One-liner:** A resume builder that never leaves your device — your data stays local, PDF export is free forever, it works offline, and there's no account to create.

**Elevator pitch:** Popular resume tools (Kickresume, Canva) charge $12–25/month, force account creation, and store your personal data on their servers. Prosume is a client-side web app: everything — your name, work history, the resume itself — lives in your browser's local storage. Nothing is ever sent anywhere. No login, no server, no cost.

---

## 2. Problem

Job seekers under time pressure — students, fresh graduates, people switching jobs — need a fast, clean, ATS-parsable resume. Existing tools solve the formatting problem but add friction and cost: recurring subscriptions, mandatory sign-ups, and data stored on a third party's infrastructure. There's room for a tool that solves _only_ the resume problem, with no strings attached.

---

## 3. Target Users

Global job seekers: fresh graduates, professionals in the middle of a job switch, freelancers, and students applying for internships.

---

## 4. Personas

- **Lina, 23** — recent graduate from Bandung. Applying to 50+ openings. Needs a resume that reliably parses through ATS software. Not willing to pay for a subscription for something she'll use for a few weeks.
- **Duta, 29** — frontend developer actively job-hunting. Keeps four versions of his resume tailored to different niches and needs to switch templates quickly without starting over.
- **Sarah, 26** — UK-based freelancer. Needs to put together a concise CV from her phone when a gig opportunity comes up with no notice.

---

## 5. Value Proposition

**"Your resume, on your device. Free. Offline. No account."**

---

## 6. Geography / Localization

Global by default. English UI, neutral date and currency formatting for MVP. An Indonesian UI toggle is a should-have (see SR-03), not a requirement.

---

## 7. Goals and Non-Goals

### Goals (MVP)

Ship a resume builder where a first-time visitor can go from a blank page to a downloaded, ATS-safe PDF in under five minutes, entirely client-side, with zero data leaving the device.

### Non-Goals (explicitly excluded from MVP — see section 9 for the full list and reasoning)

- AI-generated bullet points
- Accounts and cross-device sync
- Job-posting-based template recommendations
- A large template library (more than 3)

---

## 8. Core User Flow

1. Land on the marketing page (hero + a single clear "Get Started" action)
2. Start from a blank resume (default), or click **"Load sample"** in the builder sidebar to start from the demo data
3. Fill in the resume form section by section, in a left-hand sidebar
4. Watch a live preview render on the right (desktop) or in a separate tab (mobile)
5. Pick one of 3 templates
6. Click **"Download PDF"** → file downloads
7. Come back later → all data is restored automatically, no login required

---

## 9. Functional Requirements

### Must-have (MVP)

| ID    | Feature            | Detail                                                                                                                                                                                                                                                    |
| ----- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-01 | Resume data form   | Sections: Personal Info (name, title, email, phone, location, website), Summary, Experience (multi-entry: role, company, dates, achievement bullets), Education, Skills (grouped by category, optional 1–5 level surfaced in Modern), Languages, Projects |
| FR-02 | Autosave           | Every change is persisted to IndexedDB on a ~300ms debounce at the persistence layer; a refresh or closed tab does not lose data                                                                                                                          |
| FR-03 | Live preview       | Resume renders in real time, in the selected template, as the form is filled in                                                                                                                                                                           |
| FR-04 | 3 templates        | **ATS Clean** (single column, no graphics — built to pass parsers), **Modern** (accent color, skill bars), **Minimal** (clean typography, no color)                                                                                                       |
| FR-05 | PDF export         | A4 PDF via `@react-pdf/renderer`: embedded fonts, pagination that never splits an entry or orphans a heading, one-click download; opt-in "Made with Prosume" footer credit off by default                                                                 |
| FR-06 | Demo data          | One click loads a neutral-global sample resume (Alex Morgan, Product Marketing Manager, Toronto) so the product can be evaluated instantly, with no data entry                                                                                            |
| FR-07 | Import/Export JSON | Backup and restore all user data via a `.json` file                                                                                                                                                                                                       |

### Should-have (if time allows)

| ID    | Feature                                     |
| ----- | ------------------------------------------- |
| SR-01 | Drag-and-drop reordering of resume sections |
| SR-02 | Dark mode                                   |
| SR-03 | UI language toggle (English/Indonesian)     |
| SR-04 | Direct browser print (`window.print`)       |

### Out of scope for MVP

| ID    | Feature                                    | Why it's deferred                                                                                                                                                              |
| ----- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NR-01 | AI-generated bullet points                 | Requires an LLM API call, which conflicts with the "nothing leaves the device" architecture. Candidate for a Phase 2 opt-in feature where the user supplies their own API key. |
| NR-02 | Accounts and multi-device sync             | Requires a backend — out of scope by design.                                                                                                                                   |
| NR-03 | Job-posting-based template recommendations | Not validated as needed yet.                                                                                                                                                   |
| NR-04 | More than 3 templates                      | Better to get 3 templates right than spread effort thin across 5+.                                                                                                             |

---

## 10. Non-Functional Requirements

- **Performance** — first load under 2 seconds on a static host; form input stays responsive with no perceptible lag even with 10+ experience entries.
- **Offline** — the entire app functions with no internet connection after the first load, via service worker caching.
- **Privacy** — zero network requests beyond loading static assets; user data never leaves the device, and this should be verifiable by anyone who opens the browser's Network tab. This is the product's core trust claim, not a footnote — treat it as a hard constraint the coding agent must never quietly violate.
- **Compatibility** — latest Chrome, Edge, Safari, Firefox; installable as a PWA on Android and iOS.
- **Accessibility** — text contrast of at least 4.5:1, full keyboard navigation, clearly labeled form fields.
- **Testing** — unit tests for data validation/serialization and template rendering; end-to-end tests covering the full create-to-export flow.
- **SEO** (landing page only) — proper metadata, an OG image, and benefit-led hero copy that makes the page worth sharing.

---

## 11. Recommended Technical Approach

Given the "no server, no account" constraint, the following stack is locked (final choices made in the setup phase and recorded in `AGENTS.md` §2):

- **Framework:** React + TypeScript + Vite, built as an installable PWA (SPA). Leverages existing React / React Native experience.
- **Local persistence:** IndexedDB via **Dexie.js** — a cleaner API than raw IndexedDB, well suited to the structured, multi-entry data in FR-01.
- **State management:** **Zustand** — lightweight, minimal boilerplate, pairs naturally with autosave-on-change.
- **Styling:** Tailwind CSS.
- **PDF export:** `@react-pdf/renderer` (locked) — a purpose-built, pixel-accurate PDF render tree with embedded fonts and deterministic A4 pagination. Screen preview and PDF use **two render trees** (DOM preview vs `@react-pdf` tree); this is deliberate. `window.print` may be added later as a secondary path only, not the primary export.
- **PWA / offline:** `vite-plugin-pwa` for service worker generation, manifest, and installability.
- **Testing:** Vitest + Testing Library for unit/component tests, Playwright for end-to-end tests.
- **Hosting:** any static host (Vercel, Netlify, GitHub Pages) — no backend required.

---

## 12. Copy & Content Requirements

The entire value proposition of this product rests on trust and clarity. Copy that reads like generic, AI-flavored marketing text undercuts that trust before a user even gets to the form. All user-facing text needs a deliberate copywriting pass — the landing page hero and sections, empty states, tooltips, button labels, and error messages. The bar: natural sentence rhythm and length variety, no generic SaaS clichés ("unlock your potential," "seamlessly," "revolutionize," "empower"), concrete and specific phrasing over vague and grand claims, contractions where they'd naturally occur in speech. This also applies to the demo data in FR-06 — it should read like an actual person's resume, not a placeholder.

---

## 13. Success Metrics

- **Activation** — a user exports their first PDF within 5 minutes of landing on the page.
- **Retention** — a user returns for a second editing session.
- **Growth** — organic sharing, e.g. a small, opt-in "Made with Prosume" credit in the exported footer.

---

## 14. Resolved Decisions (from setup phase)

These were open questions during setup; each is now locked and reflected in `AGENTS.md` and the code:

1. **PDF export (FR-05):** `@react-pdf/renderer` — dedicated PDF render tree with embedded fonts and deterministic A4 pagination; screen preview and PDF use two render trees by design.
2. **Template directions:** locked one-liners per template (ATS Clean = single-column parser-safe; Modern = accent + skill bars, two-zone; Minimal = monochrome typographic hierarchy), see `AGENTS.md` §6.
3. **Demo data (FR-06):** a neutral-global profile (Alex Morgan, Product Marketing Manager, Toronto) rather than Indonesia-specific, matching the global target in section 6.
4. **"Made with Prosume" footer credit:** opt-in, off by default; controlled by an explicit user toggle and rendered only when enabled.
