# Copywriting Skill — PureCV

Load this skill whenever you write or edit any user-facing text: landing hero/sections, navigation, form labels/placeholders/empty states, tooltips, button labels, error/validation messages, confirmation dialogs, and demo resume content (`data/demoResume.ts`). This is not landing-only — it applies to every string a user reads.

## Core Principles (from PRD §12)

### 1. Natural sentence rhythm and length variety
Write like a person talks. Mix short and longer sentences. Avoid uniform, rhythmic corporate prose. Read it aloud — if you wouldn't say it, don't ship it.

### 2. No generic SaaS clichés
Banned words/phrases (non-exhaustive): unlock, seamlessly, revolutionize, empower, supercharge, unleash, cutting-edge, next-generation, world-class, game-changer, leverage, synergy, elevate, holistic. If a phrase could describe any SaaS product, it's not describing PureCV.

### 3. Concrete and specific over vague and grand
Name the actual thing, number, and outcome. "Free forever" means something; "affordable pricing" does not. "Your data never leaves your browser" beats "we value your privacy." Show receipts: ATS-safe, one click, A4, offline after first load.

### 4. Contractions where natural
Use you'll, don't, it's, we've, you're when spoken English would. PureCV is a direct, helpful tool — not a legal document. Exception: avoid contractions only when the tone must be deliberately formal (e.g., privacy commitment).

### 5. Trust through plain language
PureCV's core claim is privacy (`PRD.md:114`). Copy must never overpromise or sound like marketing fluff that undermines trust. Prefer understatement. Let facts carry weight.

## Voice
*   Direct, calm, matter-of-fact. Like a competent friend helping you format a resume at a café.
*   Second person ("you/your") for actions, first-person plural ("we") only when stating a commitment (e.g., "We don't see your data — it never leaves your device").
*   UK-leaning neutral-global English. No idioms that don't travel.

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
- [ ] Read it aloud. Does it sound like a human?
- [ ] Varied sentence lengths? No three same-length sentences in a row.
- [ ] Zero banned clichés?
- [ ] Could this describe any other product? If yes, make it specific to PureCV.
- [ ] Contractions used where natural?
- [ ] Landing copy includes target keywords naturally (don't stuff) — see `seo` skill.
- [ ] Demo resume reads like a real person's achievements with numbers, not filler ("Experienced professional seeking...")?

## Where to Apply
*   `src/features/landing/**` — hero, feature sections, FAQ, footer
*   `src/features/resume-form/**` — labels, placeholders, helper text, empty states
*   `src/features/builder/**` — preview tab labels, template names/descriptions
*   `src/features/export/**` — Export PDF, Import/Export JSON copy
*   `src/data/demoResume.ts` — every bullet must pass this skill
*   `src/lib/seo.ts` — title and meta description are copy, not just tags
