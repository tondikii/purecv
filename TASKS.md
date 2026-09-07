# TASKS.md — Prosume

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
- [x] **T-07 — `vite-plugin-pwa` scaffold (shell precache, manifest)** — `registerType:'autoUpdate'`, `workbox.globPatterns: ['**/*.{js,css,html,woff2,svg,png}']`, `includeAssets: ['favicon.ico','og-image.png','fonts/*']`; manifest `name:"Prosume"`, `short_name:"Prosume"`, `display:"standalone"`, 192+512 icons; `vite build` emits `sw.js` + `manifest.webmanifest`; manifest returns 200 — _Depends: T-01, T-02_
- [x] **T-08 — Canonical `ResumeData` type (`src/types/resume.ts`)** — Matches `AGENTS.md:5`: `personalInfo` (name/title/email/phone/location/website), `summary`, `experience[]` (id/role/company/startDate/endDate/bullets), `education[]`, `skills[]` (id/name/level 1-5), `languages[]`, `projects[]`, `meta` (templateId `ats-clean|modern|minimal`, updatedAt ISO, showMadeWithProsume boolean); `tsc --noEmit` passes; no `any` — _Depends: T-01_
- [x] **T-09 — Zod validation (`src/lib/schema.ts`)** — `resumeDataSchema` + `parseResumeData`/`safeParseResumeData`; tests: valid full passes, empty strings allowed, corrupted (missing id, level 6, bad date) fails with typed error — _Depends: T-08_
- [x] **T-10 — Dexie single instance (`src/lib/db.ts`) v1** — Only Dexie touchpoint; `new Dexie('prosume')` `version(1).stores({ resumes: 'id, updatedAt' })`; helpers `saveResume`/`loadResume`/`clearResume`; `fake-indexeddb` save→load round-trip; schema validated on load — _Depends: T-08, T-09_
- [x] **T-11 — `resumeStore` with debounced autosave (`FR-02`)** — `useResumeStore` holds `ResumeData`; every setter updates `meta.updatedAt`; persists to Dexie debounced ~300ms; mount hydrates via `loadResume()` (blank if empty, no auto demo); test: mutate → 400ms → `loadResume()` persisted; refresh simulation restores; `QuotaExceededError` fallback — _Depends: T-10_
- [x] **T-12 — `uiStore` (template, preview tab, dark-mode flag)** — `useUiStore` holds `templateId`, `previewTab`, `isDark` (default false, `SR-02` stub); typed selectors; test toggles template — _Depends: T-04_
- [x] **T-13 — JSON Import/Export helpers (`FR-07`)** — Export `Blob` `application/json` + `prosume-backup-YYYY-MM-DD.json` download; Import `JSON.parse` → `schema.parse` → `saveResume` → hydrate; invalid file → human error "That file doesn't look like a Prosume backup — ..." without corrupting data; tests valid/minimal/corrupted; no network — _Depends: T-09, T-10, T-11_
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
- [x] **T-33 — One-click Download PDF flow (`FR-05`)** — Button `pdf(getPdfDocument(...)).toBlob()` → `URL.createObjectURL` → anchor `download="Prosume-Resume.pdf"` → `revokeObjectURL`; disabled until hydrated + spinner; no server; dynamically imported so landing <2s; Playwright download non-empty — _Depends: T-30→T-32, T-11_
- [x] **T-34 — Footer credit opt-in wiring** — `meta.showMadeWithProsume` default `false` via toggle (copywriting label); true → discreet `<Text> Made with Prosume</Text>` last page bottom (`fontSize:7, color:#999`), false → no space; test both — _Depends: T-30→T-33_

> **Checkpoint 2 — Builder Ready.** Blank → fill any section → live preview in 3 templates → A4 PDF download, all bound to store and autosaved. Verify empty/minimal/10+ entries; `vitest` + `playwright` smoke for builder→export. **Pause for go-ahead** before offline/landing.

---

## Phase 3 — Offline, Landing & SEO

> Make it findable and fully offline — PWA installable, then landing that ranks.

- [x] **T-35 — Offline verification of all flows** — `vite-plugin-pwa` precaches fonts/icons/JS/CSS/`og-image.png`; offline after one load: edit→refresh persists, switch template→preview updates, Download PDF downloads, Import/Export JSON works, demo load; Network idle; Playwright `context.setOffline(true)` — _Depends: T-07, T-11, T-27, T-33_
- [x] **T-36 — Installability (Android/iOS)** — Icons 192+512, `manifest.webmanifest` 200, `name:"Prosume"`, `display:"standalone"`; Lighthouse PWA ≥90; Add to Home Screen screenshots — _Depends: T-07_
- [x] **T-37 — SEO single source (`src/lib/seo.ts`)** — `seoConfig` title 50–60 chars (keyword front e.g. "Prosume — Free, Offline Resume Builder That Stays on Your Device"), description 140–160 chars (1–2 secondary keywords naturally), canonical absolute URL, og (title/description/image/url/type), twitter, jsonLd `SoftwareApplication` (`offers:{price:0}`, `featureList: offline/privacy/no-account/ATS-ready`); test lengths + URLs + keywords (`AGENTS.md:9`) — _Depends: T-08_
- [x] **T-38 — Landing scaffold + head wiring** — `src/features/landing/` hero + feature sections + header/footer + CTA "Start your resume — free" → `/builder`; `index.html` `lang="en"`, `viewport`, title/description/canonical/OG/Twitter/JSON-LD from `seo.ts` (no scattered strings); one `<h1>` + `h1→h2→h3`; `view-source:` shows tags without JS; Playwright head asserts on `/` — _Depends: T-37_
- [x] **T-39 — Landing feature sections (benefit-led, ATS + offline + privacy)** — Sections "Your resume, on your device" (privacy) + "ATS-ready templates" + "Works offline, no account needed" — H2s for search intent; semantic HTML, descriptive links, alt text; CTA hero + bottom — _Depends: T-38_
- [x] **T-40 — Static SEO assets (`public/`)** — `og-image.png` 1200×630 (static + precached), `favicon.ico`, `robots.txt` (`Allow:/`, `Disallow:/builder`, `Sitemap: https://<host>/sitemap.xml`), `sitemap.xml` single `<url>` for canonical `/`; `curl` 200 — _Depends: T-38_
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

## Phase 5 — AI Assist: Generate & Polish (Summary, Experience)

> Iteration 1 of AI assist. **Privacy note (explicit exception to `AGENTS.md §0`):** the Groq call is the only code path that sends user data off-device, and it is **strictly user-triggered** — a Groq request appears in the Network tab only when the user clicks the AI button, never on autosave/preview/export, never in the background. This is acceptable for **local development only**; the lock before shipping is a backend proxy (Vercel Edge / Cloudflare Worker) that holds the key server-side. `groqClient.ts` must carry the SECURITY TODO comment; reviewers block deploy without it. Execute T-50 → T-55 before any T-S* stretch.

- [x] **T-50 — AI context builder (`src/services/ai/buildResumeContext.ts`)** — Extract & summarize every **filled** field from `useResumeStore.getState().data`: skills (name + category), experience (role, company, dates, existing bullets per entry), education (degree, institution, dates, bullets), projects (name, link, description), languages (name, proficiency). **Skip empty/blank fields entirely** — never emit "N/A" or placeholder values. Return one structured context object (JSON-shaped, clearly labeled keys) shared by both `generateSummary()` and `generateAchievements()` so the "collect all relevant data" logic is not duplicated/inconsistent. Unit tests: empty resume → minimal context with no empty keys; partial resume → only filled sections present; full (demo) resume → every section populated; test asserts no `fetch` is called — _Depends: T-11, T-08_

- [x] **T-51 — Groq client (`src/services/ai/groqClient.ts`) + env wiring** — Single service module wrapping all API calls; native `fetch` to `https://api.groq.com/openai/v1/chat/completions` (OpenAI-compatible, no SDK), model `llama-3.3-70b-versatile`, key from `import.meta.env.VITE_GROQ_API_KEY`. Exports `generateSummary(context, mode: 'generate' | 'polish'): Promise<string>` and `generateAchievements(context, mode): Promise<string[]>`; achievements use Groq JSON mode (`response_format: { type: 'json_object' }`) with explicit prompt instruction, parsed to `string[]` at the boundary. System prompt bans inventing facts (companies, numbers, dates, titles, skills not in user input) — task is to reformulate & connect existing data only. Handle free-tier 429 (simple retry or clear message) and invalid-key/network errors with actionable messages. Top-of-file comment: exact SECURITY TODO (browser-exposed `VITE_GROQ_API_KEY`, OK for local dev only, move behind backend proxy before production). No component imports Groq directly — everything goes through this module/hook. Add `.env.local.example` with placeholder `VITE_GROQ_API_KEY=your_key_here`; verify `.gitignore` covers `.env.local`. Tests with mocked `fetch`: summary success, achievements success (JSON array parse), malformed JSON, 429, 401 — _Depends: T-50_

- [x] **T-52 — Reusable hook (`src/hooks/useAiAssist.ts`)** — Wraps loading/error/result state around `groqClient` so `summary-section` and `experience-section` share identical UX logic (e.g. `{ status: 'idle' | 'loading' | 'success' | 'error', result, error, run(mode), reset }`). Components never call `groqClient` directly. Tests: idle→loading→success lifecycle; error clears result — _Depends: T-51_

- [x] **T-53 — Summary section AI UI (`summary-section.tsx`)** — Small AI action button near the summary textarea: **"✨ Generate with AI"** when field is empty, **"✨ Polish with AI"** when it has content; loading = disabled + spinner + "Generating…". Result appears in a small preview panel labelled **"AI suggestion"** with **Accept** (writes to the field) / **Discard** (leaves the field untouched) — never auto-overwrite. Show the one-time per-section microcopy (info icon/tooltip): "Let AI write your summary using the skills, experience, education, and projects you've already added — no need to start from a blank page." If all other data (skills/experience/etc.) is empty, still allow the click but show the hint "Fill in your experience or skills first for a more accurate summary". Clear, actionable error state (invalid key, network, 429) — no silent fail. Use `motion/react` transitions consistent with `Builder.tsx`; accessible (labels, focus, `aria-live` for errors). Component tests: label switches by empty/filled, loading state on pending, Accept writes to store, Discard does not, empty-data hint shows, error surfaces — _Depends: T-52, T-16_

- [x] **T-54 — Experience entry AI UI (`experience-section.tsx`)** — Per-entry AI control near the achievements bullets, with per-entry state isolation (extract a colocated subcomponent). Button: **"✨ Generate with AI"** when the entry's bullets are empty, **"✨ Polish with AI"** otherwise. Output is a list of bullet strings in an "AI suggestion" preview with Accept (writes to that entry's `bullets`) / Discard. Same loading spinner, per-section first-time microcopy: "Let AI turn your notes into strong, achievement-focused bullet points, using your skills and projects for extra context recruiters look for." Hint when skills/projects are empty (button still works). Clear error handling as in T-53. Tests: generate flow only writes on Accept, Discard leaves bullets unchanged, two entries don't share AI state, error handling — _Depends: T-52, T-16_

- [x] **T-55 — Env docs + privacy/network audit + green suite + copywriting pass** — `.env.local.example` committed; `.gitignore` confirmed to ignore `.env.local`; grep audit proves Groq `fetch` lives **only** in `groqClient.ts` and all components call only the service/hook; Network tab mental model: no background traffic, request only on explicit AI click. Copy reviewed against `copywriting` skill — no overclaiming ("guaranteed"/"perfect"), value phrased believably (saves time, professional framing built from the user's own data). `vitest run` + `eslint` green; tests from T-50→T-54 all pass — _Depends: T-53, T-54_
- [x] **T-56 — SEO keyword expansion + live-domain fix** — Real deployed host is `https://prosume-ai.web.app` (`.firebaserc` → `prosume-ai`); replaced every stale `prosume.app` canonical/OG/robots/sitemap reference (`src/lib/seo.ts`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, e2e specs). Retargeted title → `"Prosume — Free Resume Builder & CV Maker, Works Offline"` (55 chars, keyword-front) and description → `"Create a free CV or resume with Prosume — an ATS-friendly resume maker and CV builder that works offline, needs no account, keeps your data on your device."` (155 chars). Landing H2s now cover search intent (`Build a CV in three steps`, `Works offline, stays on your device`); FAQ extended to cover `free CV maker` + `resume builder no account` and moved to `seo.ts` so on-page FAQ and `FAQPage` JSON-LD never drift. JSON-LD upgraded to an `@graph` (`SoftwareApplication` + `WebSite` + `FAQPage`) with `featureList` covering CV maker / CV builder / resume maker. `firebase.json` adds `X-Robots-Tag: noindex, nofollow` header for `/builder**`. `seo.test.ts` + `seo-static.spec.ts` assert new keywords and the deploy host; `vitest run` + `tsc -b` + `playwright test` green — _Depends: T-42_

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
T-50 → T-51 → T-52 → T-53 → T-55
                 └→ T-54 ──┘
```

## Execution Rules

1. Work phase by phase; respect checkpoints (only pause points for go-ahead).
2. Each task is one agent turn: small enough to implement + test + verify in one pass.
3. Check the box `[ ]`→`[x]` only after tests pass and reviewer (human or `reviewer` subagent) approves.
4. If a task uncovers missing setup, amend `TASKS.md` and get confirmation.
5. Should-haves (`T-S*`) are stretch — post-Checkpoint 2 only; cut explicitly if must-have P0s need the time.
