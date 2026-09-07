# SEO Skill — Prosume

Load this skill for any task touching `src/lib/seo.ts`, `src/features/landing/**`, `public/robots.txt`, `public/sitemap.xml`, `index.html` head, or landing copy. Landing (`/`) is the **only** indexable surface — builder (`/builder`) must not be indexed (`AGENTS.md:9`).

## Rules

### 1. Single Source of Truth

`src/lib/seo.ts` owns: `title`, `meta description`, `canonical`, `og:title/description/image/url/type`, `twitter:card/title/description/image`, `robots`, and JSON-LD (`SoftwareApplication` with `offers: { price: 0 }`, `featureList: ["offline", "privacy-first", "no account", "ATS-ready"]`). No scattered strings in components.

### 2. Keyword Targeting (natural, not stuffed)

Primary: "free resume builder", "offline resume builder", "ATS resume builder", "resume builder no account", "privacy resume builder", "CV maker", "CV builder", "resume maker". Live host is `https://prosume-ai.web.app` (T-56) — every canonical/OG/sitemap/robots URL must point there.

- `<title>` 50–60 chars, primary keyword near front: e.g., `"Prosume — Free, Offline Resume Builder That Stays on Your Device"` (~60 chars)
- `<meta name="description">` 140–160 chars, includes 1–2 secondary keywords + benefit: e.g., `"Build an ATS-ready resume in minutes. Prosume runs entirely in your browser — no account, no uploads, works offline. Free forever."`
- One `<h1>` per landing, matching title intent. H2s cover search intent in human language: "ATS-ready templates", "Works offline, no account needed", "Your data never leaves your device".

### 3. Head & Technical

- `lang="en"` on `<html>`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<link rel="canonical" href="https://<host>/">` (absolute, matching hosting domain).
- Landing: `<meta name="robots" content="index, follow">` — Builder: `<meta name="robots" content="noindex, nofollow">` (also add `X-Robots-Tag` header if host supports it).
- `public/robots.txt`: `Allow: /`, `Disallow: /builder`, `Sitemap: https://<host>/sitemap.xml`
- `public/sitemap.xml`: exactly one `<url><loc>https://<host>/</loc></url>` — no SPA fragments.
- Use `BrowserRouter` with static-host fallback rewrite (e.g., `vercel.json`/`_redirects` SPA fallback) — avoid hash routing for landing crawlability.
- OG image `public/og-image.png` 1200×630, absolute `og:image` URL, alt text, precached but also statically reachable for scrapers.

### 4. JSON-LD (in `<head>` or via `seo.ts` helper)

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Prosume",
  "applicationCategory": "BusinessApplication",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "featureList": ["offline resume builder", "ATS-ready templates", "no account", "privacy-first"],
  "operatingSystem": "Web"
}
```

### 5. Landing Content

Use the `copywriting` skill for all hero/section copy. Keep landing JS lean — defer builder chunk — so Core Web Vitals (LCP <2.5s) and Lighthouse Perf help SEO.

### 6. Verification Checklist (before marking SEO done)

- [ ] Lighthouse SEO ≥95, Perf ≥90 on landing
- [ ] `view-source:https://<host>/` shows title/description/canonical/OG/Twitter/JSON-LD without JS execution
- [ ] `curl /sitemap.xml` and `curl /robots.txt` return 200 with correct content
- [ ] `noindex` on `/builder` verified (view-source + `curl`)
- [ ] Social preview renders correctly (opengraph.xyz, Twitter Card Validator, Slack unfurl)
- [ ] Single H1, logical H2/H3 hierarchy, all images have `alt`, all links have descriptive text
- [ ] Unit test: `seo.ts` exports contain expected keywords and absolute URLs; Playwright: `expect(page.locator('head title')).toContainText('Prosume')` and meta tag assertions on `/`
