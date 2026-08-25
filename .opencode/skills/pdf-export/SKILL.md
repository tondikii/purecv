# PDF Export Skill — PureCV (`@react-pdf/renderer`)

Load this skill for any task touching `FR-05`, templates' `*Pdf.tsx`, `src/lib/pdf.ts`, fonts, or the Export button flow. The stack decision is locked: `@react-pdf/renderer` with two render trees (DOM preview vs PDF) — see `AGENTS.md:47`.

## Conventions

### 1. Two Trees, One Contract
*   Every template (`ats-clean`, `modern`, `minimal`) exports `*Preview.tsx` (Tailwind DOM) and `*Pdf.tsx` (`@react-pdf/renderer`). Both accept the same `ResumeData` prop type from `src/templates/types.ts` / `src/types/resume.ts`.
*   Never render a field in one tree and omit it in the other. If you add a field to `ResumeData`, update all 6 components (3 previews + 3 PDFs) in the same PR/task.
*   Share no JSX between trees — they use different primitives (`<div>` vs `<View>/<Text>`). Share only data, helpers, and style constants.

### 2. Page & Layout
*   Page size `A4` (`210mm x 297mm`), margins 15–20mm (use 15mm as default). Set explicitly: `<Page size="A4" style={{ padding: 40 }}>` (40pt ≈ 14mm — adjust to spec).
*   Single page if content fits; paginate cleanly otherwise. Never emit a blank second page. Test by rendering minimal resume and asserting one page.
*   Avoid orphans: never leave a section heading alone at page bottom. Keep each `Experience`/`Education` entry together where possible — use `wrap={false}` on entry `<View>` or manual break logic; if an entry is too tall, allow break inside bullets, not between heading and first bullet.
*   No tables, no `html2canvas` rasterization. PDF must be selectable text for ATS parsers.

### 3. Fonts — Offline Only
*   Vendor fonts locally under `public/fonts/` and `src/assets/fonts/` (e.g., Inter Regular/Bold). Register once in `src/lib/pdf.ts`:
    ```ts
    import { Font } from '@react-pdf/renderer';
    Font.register({ family: 'Inter', src: '/fonts/Inter-Regular.woff2' });
    Font.register({ family: 'Inter', fonts: [{ src: '/fonts/Inter-Bold.woff2', fontWeight: 700 }] });
    ```
*   Never fetch from Google Fonts at render time. Verify Network tab stays idle during `pdf().toBlob()`.
*   Embed fonts — ATS parsers and print fidelity depend on it. Test that PDF file contains embedded subset (open in Acrobat → File → Properties → Fonts).

### 4. Export Flow
*   One-click download: `const blob = await pdf(<AtsCleanPdf data={resumeData} />).toBlob(); const url = URL.createObjectURL(blob);` + anchor `download="PureCV-Resume.pdf"` + `URL.revokeObjectURL` after click. No server round-trip.
*   Disable the Export button until `ResumeData` is hydrated from Dexie. Show a spinner, not a silent failure.
*   Filename: `PureCV-<kebab-name>.pdf` or `PureCV-Resume.pdf` if name empty.

### 5. Footer Credit
*   Flag `meta.showMadeWithPureCV` (default `false`, opt-in). When true, render a small footer at page bottom: `<Text style={{ fontSize: 7, color: '#999', textAlign: 'center' }}>Made with PureCV</Text>` — discreet, last page only. When false, render nothing (no empty space reserved).

### 6. Testing
*   For each template, assert: renders without throwing for empty `ResumeData`, minimal (name + one experience), and maximal (10+ experience entries) — see `PRD.md:111` perf note.
*   Snapshot the PDF tree JSON or at least assert expected sections exist (e.g., `expect(tree).toContain("Experience")` via `pdf` render string extraction). Do not rely on visual inspection alone.
*   Manual QA: open exported PDF in Chrome + Adobe Acrobat, check margins, no clipped bullets, selectable text, fonts embedded, single vs multi-page correct.

### 7. Common Pitfalls
*   `@react-pdf/renderer` does not support Tailwind classes, media queries, or web CSS like `gap` in older versions — use explicit `StyleSheet.create` with flex.
*   Images/icons: avoid or inline as SVG primitives; no external CDN icons.
*   Keep PDF bundle small: dynamically `import()` the PDF tree behind the Export button so landing load stays <2s.
