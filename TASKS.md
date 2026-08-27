# TASKS.md — PureCV

> Execution source of truth for the build phase. `AGENTS.md` defines _how_; this file defines _what_ and _when_. Execute in dependency order. Do not invent, skip, or reorder without updating this file. A task is done only when its acceptance criteria are met **and** `vitest run` (and `playwright test` when applicable) is green (`AGENTS.md:4.4`). Privacy constraint (`AGENTS.md:0`) applies to every task.

---

## Phase 1 — Foundation (Scaffold, Data & State)

> Covers tooling, persistence, state, and routing — everything the builder stands on.

- [x] **T-01 — Initialize Vite + React + TypeScript (SPA, strict)** — `npm create vite@latest` with `react-ts` template runs; `npm run dev` serves on localhost; `tsconfig.json` has `strict:true`, `noUnusedLocals`; SPA fallback rewrite configured for static host — _Depends: —_
- [x] **T-02 — Tailwind CSS + vendored fonts/icons** — `tailwindcss` v3+ via `tailwind.config.ts` + `src/styles/globals.css`; vendored Inter (OFL) under `public/fonts/` via `@font-face` (no Google Fonts request); `lucide-react` or heroicons bundled (no CDN); `npm run build` includes fonts in `dist/assets` — _Depends: T-01_
- [x] **T-03 — ESLint (flat config, `typescript-eslint`) + Prettier + pre-commit hook** — `eslint.config.js` flat config + `prettier`; `npm run lint` + `npm run format:check` pass; `husky`/`simple-git-hooks` + `lint-staged` on pre-commit — _Depends: T-01_
- [x] **T-04 — Zustand installed, store skeletons** — `zustand` installed; `src/stores/resumeStore.ts` + `src/stores/uiStore.ts` export typed hooks with placeholder state; `tests/unit/stores.test.ts` mounts without throw — _Depends: T-01_
- [x] **T-05 — Vitest + Testing Library setup** — `vitest` + `@testing-library/react` + `jsdom` + `fake-indexeddb` in `vite.config.ts`; `vitest run` passes dummy `src/lib/__tests__/sanity.test.ts`; `npm run test` alias — _Depends: T-01_
- [x] **T-06 — Playwright E2E setup** — `playwright.config.ts` with `webServer` to Vite preview; `npx playwright test` runs dummy `tests/e2e/example.spec.ts`; `npm run test:e2e` alias — _Depends: T-01_
- [x] **T-07 — `vite-plugin-pwa` scaffold (shell precache, manifest)** — `registerType:'autoUpdate'`, `workbox.globPatterns: ['**/*.{js,css,html,woff2,svg,png}']`, `includeAssets: ['favicon.svg','og-image.png','fonts/*']`; manifest `name:"PureCV"`, `short_name:"PureCV"`, `display:"standalone"`, 192+512 icons; `vite build` emits `sw.js` + `manifest.webmanifest`; manifest returns 200 — _Depends: T-01, T-02_
- [x] **T-08 — Canonical `ResumeData` type (`src/types/resume.ts`)** — Matches `AGENTS.md:5`: `personalInfo` (name/title/email/phone/location/website), `summary`, `experience[]` (id/role/company/startDate/endDate/bullets), `education[]`, `skills[]` (id/name/level 1-5), `languages[]`, `projects[]`, `meta` (templateId `ats-clean|modern|minimal`, updatedAt ISO, showMadeWithPureCV boolean); `tsc --noEmit` passes; no `any` — _Depends: T-01_
- [x] **T-09 — Zod validation (`src/lib/schema.ts`)** — `resumeDataSchema` + `parseResumeData`/`safeParseResumeData`; tests: valid full passes, empty strings allowed, corrupted (missing id, level 6, bad date) fails with typed error — _Depends: T-08_
- [x] **T-10 — Dexie single instance (`src/lib/db.ts`) v1** — Only Dexie touchpoint; `new Dexie('purecv')` `version(1).stores({ resumes: 'id, updatedAt' })`; helpers `saveResume`/`loadResume`/`clearResume`; `fake-indexeddb` save→load round-trip; schema validated on load — _Depends: T-08, T-09_
- [x] **T-11 — `resumeStore` with debounced autosave (`FR-02`)** — `useResumeStore` holds `ResumeData`; every setter updates `meta.updatedAt`; persists to Dexie debounced ~300ms; mount hydrates via `loadResume()` (blank if empty, no auto demo); test: mutate → 400ms → `loadResume()` persisted; refresh simulation restores; `QuotaExceededError` fallback — _Depends: T-10_
- [x] **T-12 — `uiStore` (template, preview tab, dark-mode flag)** — `useUiStore` holds `templateId`, `previewTab`, `isDark` (default false, `SR-02` stub); typed selectors; test toggles template — _Depends: T-04_
- [x] **T-13 — JSON Import/Export helpers (`FR-07`)** — Export `Blob` `application/json` + `purecv-backup-YYYY-MM-DD.json` download; Import `JSON.parse` → `schema.parse` → `saveResume` → hydrate; invalid file → human error "That file doesn't look like a PureCV backup — ..." without corrupting data; tests valid/minimal/corrupted; no network — _Depends: T-09, T-10, T-11_
- [x] **T-14 — Demo resume neutral-global data (`FR-06`, `src/data/demoResume.ts`)** — `demoResume: ResumeData` realistic (e.g., "Alex Morgan, Marketing Coordinator, Toronto", globally relatable); achievements with numbers, natural phrasing, passes `copywriting` skill; copywriter approved; `schema.parse(demoResume)` passes; "Load sample" loads via `saveResume` — _Depends: T-09_
- [x] **T-15 — App routing (`/` landing, `/builder`)** — `src/app/router.tsx` `BrowserRouter` (not hash) `/`→Landing `/builder`→Builder; SPA fallback (`vercel.json`/`_redirects`); builder `noindex,nofollow`, landing `index,follow`; Playwright asserts 200 + correct `robots` — _Depends: T-01_

> **Checkpoint 1 — Foundation Ready.** `npm run dev`/`build`/`lint` + `vitest run` + `playwright test` green on scaffold; `ResumeData` type + Zod + Dexie + autosave + routing all verified. Type→refresh persists; import/export round-trip. **Pause for go-ahead** before builder.

---

## Phase 2 — Builder (Form, Templates, Preview & PDF)

> The core value prop: fill any resume, watch it render live in 3 templates, download an A4 PDF — all offline.

- [x] **T-16 — Shared UI primitives (`src/components/ui/`)** — `Button`, `Input`, `Textarea`, `Select`, `Section` (collapsible), `Badge` — Tailwind only, a11y defaults (`<button>`, `label`+`id`+`aria-describedby`, `focus-visible:ring`); axe zero violations — _Depends: T-02_
- [x] **T-17 — Personal Info section (`FR-01` partial)** — Fields name/title/email/phone/location/website; controlled `useResumeStore`; email format validation + `aria-invalid`; blank empty state; test typing updates store — _Depends: T-11, T-16_
- [x] **T-18 — Summary section** — `Textarea` bound to `summary`; human placeholder (copywriting skill); helper text guidance — _Depends: T-11_
- [x] **T-19 — Experience multi-entry (`FR-01` core)** — Add/remove/reorder (nanoid), role/company/startDate(YYYY-MM)/endDate/bullets list; ISO dates; empty state "Nothing here yet. Add your most recent role — ..." (copywriting approved); focus moves to new entry; test add 3 → remove middle → order — _Depends: T-11, T-16_
- [x] **T-20 — Education section** — Multi-entry degree/institution/dates; required validation — _Depends: T-11_
- [x] **T-21 — Skills (level 1-5) + Languages + Projects** — `Skills` (name + level slider/dots `aria-valuenow`), `Languages` (name+proficiency), `Projects` (name/link/description optional); stable `id` — _Depends: T-11_
- [x] **T-22 — Builder layout — sidebar form + responsive preview tab** — Desktop `flex` sidebar (scrollable) + right preview pane; mobile tabs "Form"/"Preview" via `uiStore.previewTab`; no lag with 10+ entries (`PRD.md:111`); Playwright 375px tab switch — _Depends: T-15, T-17→T-21_
- [x] **T-23 — Template contract (`src/templates/types.ts`)** — `TemplateProps = { data: ResumeData }` + helpers `formatDateRange`/`hasContent`; single prop shape; test type-checks — _Depends: T-08_
- [x] **T-24 — ATS Clean DOM preview (`FR-04` partial)** — `AtsCleanPreview.tsx` single-column, no color/graphics, whitespace, parser-safe headings/bullets; all fields covered (empty sections hidden); contrast ≥4.5:1; test minimal/full no-throw — _Depends: T-23_
- [x] **T-25 — Modern DOM preview** — `ModernPreview.tsx` accent color + skill bars (`aria-valuenow`), header name/title/contact, two-zone layout; readable without CSS — _Depends: T-23_
- [x] **T-26 — Minimal DOM preview** — `MinimalPreview.tsx` single-column, monochrome, typographic hierarchy only — _Depends: T-23_
- [x] **T-27 — Live preview orchestrator (`FR-03`)** — `PreviewPane` subscribes `useResumeStore` + `uiStore.templateId`; renders selected preview in real time; empty-state copywriting approved; input→preview <100ms, no network — _Depends: T-11, T-12, T-24→T-26_
- [x] **T-28 — Template picker UI** — Segmented control/cards `ats-clean`/`modern`/`minimal` with human descriptions; updates `uiStore` + `meta.templateId`; keyboard operable; Playwright pick each → preview changes — _Depends: T-12, T-27_
- [x] **T-29 — PDF helpers + font registration (`src/lib/pdf.ts`)** — `Font.register` vendored Inter Regular/Bold from `/fonts/*.woff2`; `getPdfDocument(templateId, data)`; A4 margins 15mm; no remote fetch; test valid element — _Depends: T-02, T-08_
- [x] **T-30 — ATS Clean PDF tree (`FR-05` partial)** — `AtsCleanPdf.tsx` `<Document><Page size="A4">` mirror of preview; embedded fonts, selectable text, margins 15mm; single page if fits else clean pagination (no blank second page, no orphaned heading); conditional footer; empty/minimal/maximal no-throw — _Depends: T-29, T-24_
- [x] **T-31 — Modern PDF tree** — `ModernPdf.tsx` mirrors Modern preview (accent `StyleSheet`, `<View>` skill bars); same pagination/footer; coverage as T-30 — _Depends: T-29, T-25_
- [x] **T-32 — Minimal PDF tree** — `MinimalPdf.tsx` mirrors Minimal preview (monochrome hierarchy) — _Depends: T-29, T-26_
- [x] **T-33 — One-click Download PDF flow (`FR-05`)** — Button `pdf(getPdfDocument(...)).toBlob()` → `URL.createObjectURL` → anchor `download="PureCV-Resume.pdf"` → `revokeObjectURL`; disabled until hydrated + spinner; no server; dynamically imported so landing <2s; Playwright download non-empty — _Depends: T-30→T-32, T-11_
- [x] **T-34 — Footer credit opt-in wiring** — `meta.showMadeWithPureCV` default `false` via toggle (copywriting label); true → discreet `<Text> Made with PureCV</Text>` last page bottom (`fontSize:7, color:#999`), false → no space; test both — _Depends: T-30→T-33_

> **Checkpoint 2 — Builder Ready.** Blank → fill any section → live preview in 3 templates → A4 PDF download, all bound to store and autosaved. Verify empty/minimal/10+ entries; `vitest` + `playwright` smoke for builder→export. **Pause for go-ahead** before offline/landing.

---

## Phase 3 — Offline, Landing & SEO

> Make it findable and fully offline — PWA installable, then landing that ranks.

- [x] **T-35 — Offline verification of all flows** — `vite-plugin-pwa` precaches fonts/icons/JS/CSS/`og-image.png`; offline after one load: edit→refresh persists, switch template→preview updates, Download PDF downloads, Import/Export JSON works, demo load; Network idle; Playwright `context.setOffline(true)` — _Depends: T-07, T-11, T-27, T-33_
- [x] **T-36 — Installability (Android/iOS)** — Icons 192+512, `manifest.webmanifest` 200, `name:"PureCV"`, `display:"standalone"`; Lighthouse PWA ≥90; Add to Home Screen screenshots — _Depends: T-07_
- [x] **T-37 — SEO single source (`src/lib/seo.ts`)** — `seoConfig` title 50–60 chars (keyword front e.g. "PureCV — Free, Offline Resume Builder That Stays on Your Device"), description 140–160 chars (1–2 secondary keywords naturally), canonical absolute URL, og (title/description/image/url/type), twitter, jsonLd `SoftwareApplication` (`offers:{price:0}`, `featureList: offline/privacy/no-account/ATS-ready`); test lengths + URLs + keywords (`AGENTS.md:9`) — _Depends: T-08_
- [x] **T-38 — Landing scaffold + head wiring** — `src/features/landing/` hero + feature sections + header/footer + CTA "Start your resume — free" → `/builder`; `index.html` `lang="en"`, `viewport`, title/description/canonical/OG/Twitter/JSON-LD from `seo.ts` (no scattered strings); one `<h1>` + `h1→h2→h3`; `view-source:` shows tags without JS; Playwright head asserts on `/` — _Depends: T-37_
- [x] **T-39 — Landing feature sections (benefit-led, ATS + offline + privacy)** — Sections "Your resume, on your device" (privacy) + "ATS-ready templates" + "Works offline, no account needed" — H2s for search intent; semantic HTML, descriptive links, alt text; CTA hero + bottom — _Depends: T-38_
- [x] **T-40 — Static SEO assets (`public/`)** — `og-image.png` 1200×630 (static + precached), `favicon.svg`, `robots.txt` (`Allow:/`, `Disallow:/builder`, `Sitemap: https://<host>/sitemap.xml`), `sitemap.xml` single `<url>` for canonical `/`; `curl` 200 — _Depends: T-38_
- [x] **T-41 — Copywriting pass (via copywriter subagent + `copywriting` skill)** — All landing, buttons, empty states, tooltips, errors, `demoResume.ts` via copywriter subagent; checklist passes (natural rhythm, zero clichés unlock/seamlessly/revolutionize/empower, concrete/specific, contractions); reviewer approves — _Depends: T-38, T-39, T-14_
- [x] **T-42 — SEO verification** — Lighthouse SEO ≥95 + Perf ≥90 on `/`; `view-source` head without JS; social preview opengraph.xyz/Twitter validator screenshot; `/builder` `noindex,nofollow` via view-source + Playwright — _Depends: T-38→T-40_

> **Checkpoint 3 — Offline & Landing Ready.** App works fully offline after first load; landing is indexable with human, keyword-aware copy; builder is `noindex`. Lighthouse + social preview artifacts attached. **Pause for go-ahead** before final QA.

---

## Phase 4 — Polish & QA

> A11y, performance, and full test coverage — the gate to shipping.

- [x] **T-43 — A11y audit & fixes (`PRD.md:116`)** — Contrast ≥4.5:1 (axe + picker) including placeholders/disabled; keyboard Tab landing→builder→form→preview→export, Enter/Space, focus-visible; every input `label` + `aria-describedby`; axe zero critical/serious in CI; VoiceOver/NVDA order — _Depends: T-16, T-22, T-38_
- [x] **T-44 — Microcopy & empty/error states polish** — Empty, validation, confirm dialogs use copywriting strings (e.g., "That email doesn't look right..." not "Invalid input"); placeholders not labels; `aria-live` where needed — _Depends: T-41_
- [x] **T-45 — Performance audit (`PRD.md:111`)** — First load <2s (Lighthouse Perf ≥90, LCP <2.5s); builder chunk deferred; 10+ entries no lag (no sync on keystroke, async debounced autosave only); bundle size documented; PDF dynamically imported — _Depends: T-22, T-27, T-33, T-38_
- [x] **T-46 — Unit/component test coverage** — `vitest run` green: `schema.test.ts`, `db.test.ts` (fake-indexeddb save/load/migration), `stores.test.ts`, `seo.test.ts` (lengths/keywords/URLs), template render tests (each preview + PDF tree empty/minimal/full no-throw `PRD.md:111`), `export.test.ts` blob — _Depends: T-09→T-14, T-23→T-33, T-37_
- [x] **T-47 — E2E create-to-export flow (`PRD.md:117`)** — `tests/e2e/create-to-export.spec.ts`: (a) blank → fill personal +2 experiences +education+skills → switch 3 templates → export non-empty PDF; (b) load sample → preview → export; (c) type→refresh→restored; (d) export JSON→clear→import→restored; CI green — _Depends: T-22, T-28, T-33, T-13_
- [x] **T-48 — Privacy & network audit** — Grep `fetch|axios|XMLHttpRequest|sendBeacon|WebSocket|EventSource` static-asset only; Network tab idle after load exercising every flow; cache inspection no user data; reviewer `PRIVACY PASS` — _Depends: T-35, T-33_
- [x] **T-49 — Final Lighthouse & cross-browser QA** — Lighthouse `/` + `/builder` SEO ≥95, A11y ≥95, PWA ≥90, Perf ≥90; Chrome/Edge/Safari/Firefox (Playwright browsers); installability Android+iOS; PDF empty/1-page/3-page pagination — _Depends: T-42, T-43, T-35_

---

## Stretch — Should-Haves (only after Checkpoint 2, cut before must-haves)

- [ ] **T-S01 — Drag-and-drop section reordering (`SR-01`)** — Handle per section/entry; order updates `ResumeData` + persists; keyboard move up/down; Playwright drag test; no autosave break — _Depends: T-22_
- [ ] **T-S02 — Dark mode (`SR-02`)** — Toggle header persists `uiStore.isDark`; Tailwind `dark:`; contrast ≥4.5:1 both modes; preview respects (DOM not PDF) — _Depends: T-12, T-22_
- [ ] **T-S03 — UI language toggle EN/ID (`SR-03`)** — Toggle persists `uiStore`; landing + form + validation via dictionary; English default; demo unchanged; Playwright toggle — _Depends: T-38_
- [ ] **T-S04 — Direct browser print (`SR-04`)** — Secondary Print `window.print` + `@media print` hiding chrome showing preview A4; not primary (primary is `@react-pdf`); print-preview check — _Depends: T-27_

---

## Dependency Graph (quick reference)

```
T-01 → T-02 → T-07 ─┐
T-01 → T-03        ├→ T-15 → T-16 → T-17→T-22 → T-27 → T-28 → T-33 → T-35 → T-49
T-01 → T-04        │   └→ T-37 → T-38 → T-39 → T-40 → T-42 ────────────┘
T-01 → T-05        │
T-01 → T-06        │
T-08 → T-09 → T-10 → T-11 → T-13 → T-47
         └→ T-14 ─┘  └→ T-19→T-21
T-23 → T-24→T-26 → T-27
T-29 → T-30→T-32 → T-33
```

## Execution Rules

1. Work phase by phase; respect checkpoints (only pause points for go-ahead).
2. Each task is one agent turn: small enough to implement + test + verify in one pass.
3. Check the box `[ ]`→`[x]` only after tests pass and reviewer (human or `reviewer` subagent) approves.
4. If a task uncovers missing setup, amend `TASKS.md` and get confirmation.
5. Should-haves (`T-S*`) are stretch — post-Checkpoint 2 only; cut explicitly if must-have P0s need the time.
