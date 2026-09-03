# Copywriting Skill — Prosume

Load this skill whenever you write or edit any user-facing text: landing hero/sections, navigation, form labels/placeholders/empty states, tooltips, button labels, error/validation messages, confirmation dialogs, and demo resume content (`data/demoResume.ts`). This is not landing-only — it applies to every string a user reads.

## Core Principles (from PRD §12)

### 1. Natural sentence rhythm and length variety

Write like a person talks. Mix short and longer sentences. Avoid uniform, rhythmic corporate prose. Read it aloud — if you wouldn't say it, don't ship it.

### 2. No generic SaaS clichés

Banned words/phrases (non-exhaustive): unlock, seamlessly, revolutionize, empower, supercharge, unleash, cutting-edge, next-generation, world-class, game-changer, leverage, synergy, elevate, holistic. If a phrase could describe any SaaS product, it's not describing Prosume.

### 3. Concrete and specific over vague and grand

Name the actual thing, number, and outcome. "Free forever" means something; "affordable pricing" does not. "Your data never leaves your browser" beats "we value your privacy." Show receipts: ATS-safe, one click, A4, offline after first load.

### 4. Contractions where natural

Use you'll, don't, it's, we've, you're when spoken English would. Prosume is a direct, helpful tool — not a legal document. Exception: avoid contractions only when the tone must be deliberately formal (e.g., privacy commitment).

### 5. Trust through plain language

Prosume's core claim is privacy (`PRD.md:114`). Copy must never overpromise or sound like marketing fluff that undermines trust. Prefer understatement. Let facts carry weight.

### 6. Relevance over completeness

Every string must be essential to the product promise: build an ATS-ready resume, offline, free, no account, data stays on the device. If a fact doesn't help someone decide to use Prosume, drop it. Never include copy just to "fill the page" or because a section "should" have text.

### 7. Human, not AI

Copy must sound like a person said it — never like a language model. Banned tells: "In today's fast-paced world", "Whether you're... or...", balanced corporate hedging ("not only... but also"), uniform sentence rhythm, over-use of em-dashes, adjective stacking ("powerful, seamless, cutting-edge"). Read it aloud. If you can't imagine a competent friend saying it at a café, rewrite it.

### 8. Concise — no TMI

Say the least that still lands the point. Cut adverbs, qualifiers, subordinate clauses that add no decision value. One strong sentence beats three weak ones. "Free forever" beats "priced at $0 for all users, now and in the future."

### 9. No redundancy — within a view or across views

Each claim appears **exactly once**, in its most impactful place. Before shipping, scan the whole page AND the whole product and delete restated claims. If the hero says "no account", the stats band, features, FAQ, and footer must not say it again. One strong statement beats four weak repetitions.

### 10. Effective

Every string pushes toward the single goal of the view it lives in. Ask: "does this help the reader take the next step?" If not, cut it or sharpen it.

## Voice

- Direct, calm, matter-of-fact. Like a competent friend helping you format a resume at a café.
- Second person ("you/your") for actions, first-person plural ("we") only when stating a commitment (e.g., "We don't see your data — it never leaves your device").
- UK-leaning neutral-global English. No idioms that don't travel.

## Before / After Examples

**1. Hero headline**

- Before: "Unlock Your Potential with Our Revolutionary Resume Builder"
- After: "A resume builder that stays on your device — free, offline, no account."

**2. Subheadline / privacy claim**

- Before: "We seamlessly empower job seekers with cutting-edge privacy solutions."
- After: "Your name, work history, everything — it lives in your browser. We never see it, and there's nothing to sign up for."

**3. Button label**

- Before: "Elevate Your Career Journey"
- After: "Start your resume — free"

**4. Empty state (Experience section)**

- Before: "No experience added yet. Leverage this section to showcase your professional journey."
- After: "Nothing here yet. Add your most recent role — you can reorder them later."

**5. Demo data bullet (FR-06)**

- Before: "Responsible for improving team performance and handling various tasks."
- After: "Cut onboarding time for new hires by 30% — wrote the checklist the team still uses."

**6. Error / validation**

- Before: "Invalid input detected. Please rectify the highlighted fields."
- After: "That email doesn't look right. Check for a typo?"

**7. Tooltip (template picker)**

- Before: "Our ATS-optimized template seamlessly ensures maximum parsability."
- After: "Single column, no graphics — built so ATS parsers read it cleanly."

## Checklist Before Committing Copy

- [ ] Read it aloud. Does it sound like a human — not like a language model?
- [ ] Varied sentence lengths? No three same-length sentences in a row.
- [ ] Zero banned clichés and zero AI-sounding tells (§7)?
- [ ] Could this describe any other product? If yes, make it specific to Prosume.
- [ ] Contractions used where natural?
- [ ] Concise? Nothing left that's non-essential (no TMI, §6 §8)?
- [ ] Every claim stated exactly once — no redundancy within this view or across views (§9)?
- [ ] Does each string help the reader take the next step (§10)?
- [ ] Landing copy includes target keywords naturally (don't stuff) — see `seo` skill.
- [ ] Demo resume reads like a real person's achievements with numbers, not filler ("Experienced professional seeking...")?

## Where to Apply

- `src/features/landing/**` — hero, feature sections, FAQ, footer
- `src/features/resume-form/**` — labels, placeholders, helper text, empty states
- `src/features/builder/**` — preview tab labels, template names/descriptions
- `src/features/export/**` — Download PDF, Import/Export JSON copy
- `src/data/demoResume.ts` — every bullet must pass this skill
- `src/lib/seo.ts` — title and meta description are copy, not just tags
