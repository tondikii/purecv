# Dexie / IndexedDB Migration Skill — PureCV

Load this skill for any task touching `src/lib/db.ts`, `src/lib/schema.ts`, `src/types/resume.ts`, Zustand persistence, or JSON import/export (`FR-02`, `FR-07`).

## Rules

### 1. Single Source, Single DB
*   One Dexie instance: `purecv` in `src/lib/db.ts`. All components/stores go through it — never import `Dexie` or `indexedDB` elsewhere. Export typed helpers: `saveResume(data)`, `loadResume()`, `clearResume()`.
*   Schema versioning is additive and explicit:
    ```ts
    export const db = new Dexie('purecv') as Dexie & { resumes: Table<ResumeData, string> };
    db.version(1).stores({ resumes: 'id, updatedAt' });
    // v2 example: never mutate v1, add a new .version():
    db.version(2).stores({ resumes: 'id, updatedAt, meta.templateId' }).upgrade(tx => { ... });
    ```
*   Never use a destructive schema without an `upgrade` migration. Dexie's version numbers are sequential — do not skip.

### 2. Canonical Type
*   `src/types/resume.ts` is canonical. `src/lib/schema.ts` validates it with Zod at every boundary: Dexie read, JSON import, demo data load. If they disagree, fix the mismatch in the same task.
*   All list entries (`experience`, `education`, `skills`, `languages`, `projects`) have stable `id: string` (nanoid/uuid) for `SR-01` reordering. Dates are ISO `YYYY-MM` strings.

### 3. Autosave (FR-02)
*   Every keystroke updates Zustand; persistence is debounced ~300ms in the store subscription (not in the UI — UI stays snappy). On app start, `loadResume()` hydrates the store; if empty, show blank form (or demo data only on explicit "Load sample" click).
*   Handle `QuotaExceededError` gracefully — show a non-blocking warning, don't lose in-memory state.

### 4. JSON Import/Export (FR-07)
*   Export: `JSON.stringify(resumeData, null, 2)` → Blob → anchor download `purecv-backup-YYYY-MM-DD.json`. Import: file input → `JSON.parse` → `schema.parse` (Zod) → `saveResume`. On validation failure, show a human error ("That file doesn't look like a PureCV backup...") — never crash.
*   Import must not require network. Validate locally.

### 5. Testing
*   Unit tests for `schema.ts` (valid, empty, minimal, corrupted JSON), and for `db.ts` with `fake-indexeddb` — assert migrations from v1→v2 preserve data.
*   E2E: type, refresh, assert data restored; import JSON, assert preview updates.

### 6. Privacy
*   User data stays in IndexedDB only. Never mirror it to `localStorage` for convenience, never send it via `fetch`, never cache it in service worker. Service worker precaches static assets only — see `pwa-offline` skill.
