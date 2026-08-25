# Accessibility Skill — PureCV

Load this skill for any task touching UI components, form sections, templates' `*Preview.tsx`, or design tokens. Requirements from `PRD.md:116`.

## Budgets (hard)
*   **Contrast ≥4.5:1** for all text (including placeholders, helper text, disabled states). Check with axe or Chrome DevTools contrast picker. Tailwind's `text-gray-500` on white often fails — verify.
*   **Keyboard navigation:** every interactive element reachable via Tab, operable via Enter/Space, focus visible (Tailwind `focus-visible:ring`), no keyboard trap. Preview/template switcher must be keyboard operable.
*   **Labeled fields:** every `<input>`, `<textarea>`, `<select>` has an associated `<label>` (`htmlFor` + `id`) or `aria-label` if label is visually hidden. Error messages linked via `aria-describedby` + `aria-invalid`.
*   **Semantic headings:** single `h1` per route, logical `h1→h2→h3` without skipping. Form sections use `<section>` + `<h2>`. Preview uses proper heading levels mirroring resume structure (name = heading, sections = `h2`).

## Implementation Conventions
*   Use native elements (`<button>`, `<a>`, `<label>`) over `<div onClick>`. If you must use a non-native, add `role` + `tabIndex={0}` + keyboard handler.
*   Shared primitives in `src/components/ui/` (Button, Input, Textarea) bake in a11y defaults — don't rebuild per feature.
*   Focus management: when adding/removing dynamic list items (experience bullets), move focus sensibly (e.g., focus new entry's first input).
*   Live preview: mark as `aria-live="polite"` only if you announce updates; otherwise keep it as a separate region with a skip link if needed.

## Testing
*   Keyboard-only pass: Tab through landing → builder → form → preview → export without a mouse.
*   `axe` / `@axe-core/playwright` in CI: zero critical/serious violations.
*   Playwright assertions: `expect(page.getByLabel('Email')).toBeVisible()`, contrast check via axe.
*   Manual: test with screen reader (VoiceOver/NVDA) for form + preview reading order.

## Do Not
*   Use `placeholder` as a label replacement.
*   Rely on color alone to convey state (e.g., error only in red — add icon/text).
*   Remove focus outlines (`outline-none`) without providing `focus-visible` alternative.
