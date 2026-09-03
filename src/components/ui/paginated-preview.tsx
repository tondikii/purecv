import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

// A4 @ 96dpi — must match the templates' `w-[210mm]` / `min-h-[297mm]`
// 297mm * 96 / 25.4 = 1122.519... px ; 210mm = 793.7 px
export const PAGE_H = 1122.52
export const PAGE_W = 793.7
const PAGE_GAP = 28
const MAX_PAGES = 24

type Props = {
  /** A single template element whose root is the A4 page (with page chrome). */
  children: ReactNode
  onPageCountChange?: (count: number) => void
  /** Template id to match PDF page padding per template (ATS/Minimal = 14mm, Modern = 16pt body). */
  templateId?: 'ats-clean' | 'minimal' | 'modern'
}

function elNodes(el: Element): HTMLElement[] {
  return Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
}

/**
 * Bottom edges (root-relative, px) where a page break is allowed.
 * We snap to the bottom of header/section/entry and also after an H2
 * section title — this mirrors @react-pdf where a section View (wrap=true)
 * can split between its title and first entry. That split produces the PDF
 * screenshot: "PROJECTS" stays at the bottom of page 1 while its cards
 * start on page 2. Entries themselves are atomic (wrap=false) so we never
 * snap inside an entry (no H3/bullet candidates).
 */
function collectBreakCandidates(root: HTMLElement): number[] {
  const rootTop = root.getBoundingClientRect().top
  const cands: number[] = []
  const seen = new Set<number>()
  const push = (el: Element) => {
    const v = el.getBoundingClientRect().bottom - rootTop
    if (!Number.isFinite(v) || v <= 0) return
    const key = Math.round(v * 10)
    if (seen.has(key)) return
    seen.add(key)
    cands.push(v)
  }
  // Direct children of the A4 root (header, sections, or grid wrapper).
  for (const kid of elNodes(root)) push(kid)

  // Sections, header and every entry marked `break-inside-avoid` — collected
  // regardless of nesting depth so Modern's grid → main → section → entry
  // chain is covered (previous shallow walk missed it and sliced mid-entry).
  // Header is also a break point so tiny resumes (just a name) still have a
  // realistic content bottom; without it cands would be only the outer wrapper
  // at 1122px and the paginator would think the resume needs 2 pages.
  const nested = root.querySelectorAll('header, section, [class*="break-inside-avoid"]')
  nested.forEach((el) => push(el))

  // Section titles (H2 = "PROJECTS" …) — only for splittable sections
  // (those containing break-inside-avoid entries, i.e. experience/education/projects
  // and Modern skills). ATS/Minimal skills/languages/summary are wrap=false in PDF
  // and must stay atomic, so their H2 must NOT be a break point.
  root.querySelectorAll('h2').forEach((el) => {
    const sec = el.closest('section')
    if (sec && sec.querySelector('[class*="break-inside-avoid"]')) push(el)
  })

  // For Modern's two-column grid, also expose the column boxes themselves as
  // break points so the paginator can snap to the end of the main flow rather
  // than the middle of the grid.
  const grid = root.querySelector('.grid')
  if (grid) {
    for (const col of elNodes(grid)) push(col)
    const main = grid.firstElementChild
    if (main) {
      for (const sec of elNodes(main as Element)) push(sec as Element)
    }
  }

  return cands.sort((a, b) => a - b)
}

/**
 * Page cut points (root-relative y). Each page shows root-y [prev, cut) — a
 * window of at most one page height, snapped to the closest block boundary so
 * lines are never sliced mid-glyph; content that crosses the boundary
 * continues on the next sheet, exactly like the exported PDF.
 */
export function computeCuts(
  root: HTMLElement,
  candidates: number[],
  pageH: number,
  topPad: number = 0,
): number[] {
  const rawTotal = root.scrollHeight
  const bottomPad = topPad
  const firstAvail = pageH - bottomPad
  const restAvail = pageH - topPad - bottomPad
  const SLIVER_PX = 32 // ≈ 2 lines

  // Effective content height — ignore the template's `min-h-[297mm]` filler
  // which forces scrollHeight to a full page even for short resumes. Use the
  // last *inner* block bottom + pad instead of the outer wrapper bottom.
  let total = rawTotal
  if (candidates.length > 0) {
    const inner = candidates.filter((c) => c < rawTotal - 0.5)
    if (inner.length > 0) {
      const realEnd = Math.max(...inner) + bottomPad
      if (realEnd < rawTotal) total = realEnd
    }
  }
  const cuts: number[] = []
  let prev = 0
  for (let p = 0; p < MAX_PAGES; p++) {
    if (prev >= total - 0.5) break
    const avail = p === 0 ? firstAvail : restAvail
    const limit = prev + avail
    // If the entire remaining content fits on this page, don't snap to an
    // earlier break point — show it all on one sheet. This keeps tiny resumes
    // (e.g. just a name) on 1 page instead of splitting at the header.
    if (total <= limit) {
      cuts.push(total)
      break
    }
    // Tiny overflow beyond the page (< 2 lines) is absorbed into the current
    // sheet by extending into the bottom margin — this keeps the demo resume
    // (which is ~6px over) on a single sheet, like the PDF, instead of
    // spawning a second page for a sliver. Only for content that fits within
    // a single page plus a sliver.
    const tinyOverflow = total - limit < SLIVER_PX && total <= firstAvail + SLIVER_PX
    let cut: number
    if (tinyOverflow) {
      cut = total
    } else {
      cut = limit
      // Snap to the furthest break point that still fits, but ensure the next
      // page will have meaningful content (at least one entry). Picking the
      // furthest candidate that leaves only bottom-padding white (e.g. 52px)
      // would create an apparently empty second page — the screenshot bug where
      // preview shows 2 pages with the second blank while PDF correctly puts
      // "Onboarding Rewrite" on page 2. So we require at least MIN_NEXT_CONTENT
      // of real content on the next page; otherwise walk to the previous break.
      const MIN_NEXT_CONTENT = 80 // ~ one entry (h3 + bullets) + a bit of pad
      let picked: number | null = null
      for (let i = candidates.length - 1; i >= 0; i--) {
        const cand = candidates[i]!
        if (cand <= limit && cand > prev) {
          const remaining = total - cand
          // If this is the last page (remaining 0) or leaves enough content, pick it.
          // If it would leave an empty-looking page (only padding white), try earlier.
          if (remaining === 0 || remaining >= MIN_NEXT_CONTENT || i === 0) {
            picked = cand
            break
          }
          // If remaining is tiny (only padding), keep searching for earlier candidate
          // that leaves more content. Don't pick this one.
        }
      }
      if (picked !== null) {
        cut = picked
      } else {
        // Fallback: furthest that fits, even if next page would be small (e.g. single bullet)
        for (let i = candidates.length - 1; i >= 0; i--) {
          if (candidates[i]! <= limit && candidates[i]! > prev) {
            cut = candidates[i]!
            break
          }
        }
      }
      // Avoid zero-progress (can happen when a single entry is taller than avail
      // and no candidate lies inside the window) — advance by avail to guarantee progress
      if (cut <= prev + 0.5) cut = Math.min(limit, total)
    }
    cuts.push(cut)
    prev = cut
  }
  if (cuts.length === 0) cuts.push(Math.max(total, pageH))

  // Merge a tiny trailing sliver that is purely rounding noise.
  while (
    cuts.length >= 2 &&
    cuts[cuts.length - 1]! - cuts[cuts.length - 2]! < SLIVER_PX &&
    total <= firstAvail + SLIVER_PX
  ) {
    cuts.splice(cuts.length - 2, 1)
    cuts[cuts.length - 1] = total
  }
  return cuts
}

/**
 * Paginates the preview into fixed A4 sheets with continuous content flow:
 * a boundary sits at the end of every page and anything past it is drawn on
 * the next sheet — matching the exported PDF. The paper ratio is always A4.
 */
export function PaginatedPreview({ children, onPageCountChange, templateId }: Props) {
  const measureRef = useRef<HTMLDivElement>(null)
  const [pageCount, setPageCount] = useState(1)
  const [cuts, setCuts] = useState<number[]>([PAGE_H])
  const [topPad, setTopPad] = useState(0)
  const reportedRef = useRef(0)
  const single = isValidSingle(children)

  const update = useCallback(() => {
    const wrap = measureRef.current
    const root = wrap?.querySelector<HTMLElement>('[data-paginate-root]')
    if (!wrap || !root || !single) return
    // Top inset for continuation pages — must match PDF Page padding per
    // template so every sheet has the same visual margin (previous bug:
    // page 2 was flush to top edge). Measure from template when possible,
    // fallback to templateId map for Modern which has 0 at root.
    let pad = 0
    const first = root.firstElementChild as HTMLElement | null
    if (first) {
      const cs = window.getComputedStyle(first)
      pad = parseFloat(cs?.paddingTop || '0')
    }
    if (!Number.isFinite(pad) || pad < 1) {
      // Fallback per-template when root has no padding (Modern outer has 0).
      // Use PDF-equivalent margins: ATS 14mm, Minimal 14.11mm, Modern body 16pt.
      if (templateId === 'modern') pad = 16 * 1.33333
      else if (templateId === 'minimal') pad = 14.11 * 3.77953
      else pad = 14 * 3.77953 // ats-clean / default
    }
    pad = Number.isFinite(pad) ? pad : 0
    // The measurer is portalled to <body>, outside the preview's CSS zoom, so
    // every value here is a true 1x paper px.
    const candidates = collectBreakCandidates(root)
    const nextCuts = computeCuts(root, candidates, PAGE_H, pad)
    setTopPad((prev) => (Math.abs(prev - pad) < 0.5 ? prev : pad))
    setCuts((prev) => {
      if (prev.length === nextCuts.length && prev.every((v, i) => Math.abs(v - nextCuts[i]!) < 0.5))
        return prev
      return nextCuts
    })
    setPageCount((prev) => (prev === nextCuts.length ? prev : nextCuts.length))
  }, [single, templateId])

  // Immediate measurement pass before fonts/layout settle, then again once
  // everything is fully settled (wrap points shift after webfont load).
  useLayoutEffect(() => {
    if (!single) return
    update()
  }, [update, single])

  useEffect(() => {
    if (!single) return
    const raf = requestAnimationFrame(() => update())
    const onLoad = () => update()
    window.addEventListener('load', onLoad)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('load', onLoad)
    }
  }, [update, single])

  // Debounced update for rapid typing / paste / AI streaming — coalesce
  // multiple ResizeObserver / store updates into one rAF to avoid jank
  // and ensure the portal has flushed the new children before measuring.
  const rafRef = useRef<number | null>(null)
  const scheduleUpdate = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      update()
    })
  }, [update])

  useLayoutEffect(() => {
    if (!single) return
    // Immediate sync measure for the current children, then also schedule
    // a rAF to catch any portal flush lag during paste/AI streaming.
    update()
    scheduleUpdate()
    // Observe layout changes (content growth / viewport resize / fonts settle).
    const ro = new ResizeObserver(() => scheduleUpdate())
    const root = measureRef.current?.querySelector<HTMLElement>('[data-paginate-root]')
    if (root) ro.observe(root)
    const onFonts = () => scheduleUpdate()
    document.fonts?.ready?.then(onFonts).catch(() => undefined)
    const onResize = () => scheduleUpdate()
    window.addEventListener('resize', onResize)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      ro.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [update, scheduleUpdate, children, single])

  // Sync reported page count.
  useEffect(() => {
    if (pageCount !== reportedRef.current) {
      reportedRef.current = pageCount
      onPageCountChange?.(pageCount)
    }
  }, [pageCount, onPageCountChange])

  if (!single) return <>{children}</>

  return (
    <>
      {/* Offscreen 1x render (portalled to <body>, outside any preview zoom). */}
      {createPortal(
        <div
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-[-10000px] opacity-0"
          style={{ width: '210mm' }}
        >
          <div data-paginate-root>{children}</div>
        </div>,
        document.body,
      )}

      <div className="flex flex-col">
        {Array.from({ length: pageCount }).map((_, p) => {
          const start = p === 0 ? 0 : (cuts[p - 1] ?? 0)
          const end = cuts[p] ?? start + PAGE_H
          // Every sheet must have the same top/bottom page margins (14mm for
          // ATS, 14.11mm for Minimal, 16pt for Modern body) — like the PDF.
          // First sheet already has top margin inside the template (p-[14mm]),
          // so frame top is 0; continuation sheets need explicit top. Bottom
          // is always via frame so the window never touches the sheet edge.
          const topPadFrame = p === 0 ? 0 : topPad
          const bottomPad = topPad
          const availH = p === 0 ? PAGE_H - bottomPad : PAGE_H - topPad - bottomPad
          const windowH = Math.max(0, Math.min(availH, end - start))
          return (
            <div
              key={p}
              data-page={p}
              style={{
                marginTop: p === 0 ? 0 : PAGE_GAP,
                paddingTop: topPadFrame,
                paddingBottom: bottomPad,
              }}
              className="relative h-[297mm] w-[210mm] shrink-0 overflow-hidden bg-white shadow-[0_14px_44px_-18px_rgba(0,0,0,0.4)] ring-1 ring-neutral-200"
            >
              <div style={{ height: windowH }} className="overflow-hidden">
                <div style={{ width: '210mm', transform: `translateY(-${start}px)` }}>
                  {children}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

function isValidSingle(node: ReactNode): boolean {
  // A single React element (the template component) — not arrays/fragments.
  // Use React's isValidElement semantics: object with $$typeof and type.
  // For React 19 the symbol is stable; we check the flag used by React.
  if (typeof node !== 'object' || node === null) return false
  const maybe = node as unknown as Record<string, unknown>
  return 'type' in maybe && 'props' in maybe && '$$typeof' in maybe
}
