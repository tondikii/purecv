# PWA / Offline Skill — PureCV

Load this skill for any task touching `vite.config.ts` (PWA), `public/manifest*`, service worker, offline support, or installability (`PRD.md:113`, `PRD.md:115`).

## Setup (`vite-plugin-pwa`)

*   Use `registerType: 'autoUpdate'`, `workbox.globPatterns` for precaching shell + JS/CSS + fonts + icons + `og-image.png`. Example:
    ```ts
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'fonts/*', 'og-image.png'],
      manifest: { name: 'PureCV', short_name: 'PureCV', display: 'standalone', theme_color: '#111827', background_color: '#ffffff', icons: [...] },
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,svg,png}'] }
    })
    ```
*   Do **not** cache IndexedDB/user data — static assets only. User data lives in Dexie.
*   Fonts and icons must be vendored under `public/` and precached — no runtime CDN fetch.

## Offline Contract
After first load, the entire app must work with no network:
form input, autosave, live preview, template switch, PDF export, JSON import/export. Verify by loading once, then going offline in DevTools → Application → Service Workers → Offline and exercising every flow.

## Installability
*   Manifest `name: "PureCV"`, `short_name: "PureCV"`, `display: "standalone"`, 192x192 + 512x512 icons, `theme_color`/`background_color` matching Tailwind config.
*   Test install on Android (Chrome) and iOS (Safari Add to Home Screen). Icons must be maskable-aware where possible.

## Testing Checklist (run before marking PWA done)
- [ ] `vite build && vite preview` → Lighthouse PWA ≥90, passes installability.
- [ ] Load once online, go offline, refresh → app shell loads, data restores from Dexie.
- [ ] Offline: edit field → autosave → refresh → edit persists.
- [ ] Offline: switch template → preview updates.
- [ ] Offline: Export PDF → downloads without network.
- [ ] Offline: Import/Export JSON → works.
- [ ] Network tab after initial load shows no requests during any of the above.
- [ ] `manifest.webmanifest` reachable, icons return 200.
- [ ] No IndexedDB data appears in service worker cache (inspect Cache Storage).
