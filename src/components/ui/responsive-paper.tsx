import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// True A4 portrait at 96dpi: 210mm ≈ 794px, 297mm ≈ 1123px (ratio √2).
// Use precise 1122.52 for page-break parity, but clamp display to rounded 1123 for layout stability.
const A4_WIDTH = 794
const A4_HEIGHT = 1123
export const A4_PAGE_H = 1122.52
// Screen real-estate reserved above/below the paper on desktop.
const DESKTOP_MIN_WIDTH = 768
const DESKTOP_VERTICAL_MARGIN = 48

type ResponsivePaperProps = {
  children: ReactNode
  className?: string
  /**
   * Whether to also shrink the page to fit the available viewport height on
   * desktop (used by the builder's sticky preview pane to avoid scrolling the
   * whole page). Decorative usages that must stay deterministic across browser
   * zoom (e.g. the landing hero sample) should set this to false so the paper
   * fills its column width alone and never jumps when viewport height changes.
   */
  fitHeight?: boolean
}

/**
 * Renders a fixed A4 template preview scaled to its container.
 *
 * - The paper is laid out at its **natural 1× size** (794×1123px) and then
 *   zoomed by the parent wrapper via CSS `zoom`. Unlike `transform:scale`,
 *   `zoom` rasterizes the layer at 1× **layout** resolution, so every glyph,
 *   line height and word-wrap is byte-identical to how the `@react-pdf` page
 *   (same font, same width) wraps text. There is therefore no sub-pixel wrap
 *   drift between the DOM preview and the exported PDF.
 * - Centering is done with flex auto margins on a container pinned to the exact
 *   scaled size (`A4 × scale`); flex centering never yields sub-pixel offsets,
 *   so the paper can never drift left/right.
 * - Desktop: fills the available width first, then — for single-page resumes —
 *   shrinks just enough to show the whole page without vertical scrolling.
 * - Mobile: width-fit only, keeping the resume readable.
 * - The ratio is always exactly A4; content is never cropped or stretched.
 */
export function ResponsivePaper({
  children,
  className = '',
  fitHeight = true,
}: ResponsivePaperProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [dims, setDims] = useState<{ scale: number; height: number } | null>(null)

  const supportsZoom =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      ? CSS.supports('zoom', '1')
      : true

  const update = useCallback(() => {
    const container = containerRef.current
    const stage = stageRef.current
    if (!container || !stage) return

    // Respect any horizontal padding/margin passed via className (e.g. "p-1")
    const cs = window.getComputedStyle(container)
    const rawW =
      container.clientWidth - parseFloat(cs.paddingLeft || '0') - parseFloat(cs.paddingRight || '0')
    // Guard against w-fit parents where clientWidth is temporarily 0 or tiny
    // before pagination has measured — fall back to bounding width if available.
    const availableW = rawW > 10 ? rawW : container.getBoundingClientRect().width
    if (availableW <= 0) return

    const widthScale = Math.min(1, availableW / A4_WIDTH)
    const naturalH = Math.max(A4_HEIGHT, stage.scrollHeight)
    const singlePage = naturalH <= A4_HEIGHT + 4

    let next = widthScale
    if (singlePage && fitHeight && window.innerWidth >= DESKTOP_MIN_WIDTH) {
      const top = container.getBoundingClientRect().top
      const availableH = window.innerHeight - top - DESKTOP_VERTICAL_MARGIN
      if (availableH > 200) {
        next = Math.min(next, availableH / naturalH)
      }
    }

    setDims((prev) =>
      prev && Math.abs(prev.scale - next) < 0.001
        ? prev
        : { scale: next, height: Math.round(naturalH * next) },
    )
  }, [])

  useEffect(() => {
    let raf = requestAnimationFrame(update)

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(update)
      })
      if (containerRef.current) ro.observe(containerRef.current)
      if (stageRef.current) ro.observe(stageRef.current)
    }

    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    window.addEventListener('resize', onResize)

    // Recalculate once fonts/layout have fully settled (hero animations etc.)
    const settle = setTimeout(update, 400)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      window.removeEventListener('resize', onResize)
      ro?.disconnect()
    }
  }, [update])

  return (
    <div ref={containerRef} className={`w-full ${className}`}>
      {/* Center the scaled sheet: flex auto-margins never drift (no subpixel x) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: dims ? Math.round(A4_WIDTH * dims.scale) : '100%',
          height: dims ? dims.height : undefined,
          marginInline: 'auto',
        }}
      >
        {/* `zoom` keeps 1× text layout (identical glyph wrap to the PDF page). Fallback to transform for Firefox <126. */}
        <div
          ref={stageRef}
          style={
            supportsZoom
              ? {
                  zoom: dims ? dims.scale : undefined,
                  width: A4_WIDTH,
                  minHeight: A4_HEIGHT,
                  ...(dims ? {} : { visibility: 'hidden' as const }),
                }
              : {
                  transform: dims ? `scale(${dims.scale})` : undefined,
                  transformOrigin: 'top center',
                  width: A4_WIDTH,
                  minHeight: A4_HEIGHT,
                  ...(dims ? {} : { visibility: 'hidden' as const }),
                }
          }
        >
          {children}
        </div>
      </div>
    </div>
  )
}
