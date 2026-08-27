import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// A4 at 96dpi: 210mm ≈ 794px wide, 297mm ≈ 1123px tall (portrait resume page).
const A4_WIDTH = 794
const A4_HEIGHT = 1123
const VERTICAL_MARGIN = 40

type ResponsivePaperProps = {
  children: ReactNode
  className?: string
}

/**
 * Renders a fixed-width A4 template preview and scales it to fit the pane.
 * For a single-page resume it also fits to the available height so the whole
 * page is visible at once (accurate A4 proportions, no over-long scroll).
 * Multi-page resumes scale by width and stay scrollable for readability.
 */
export function ResponsivePaper({ children, className = '' }: ResponsivePaperProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [dims, setDims] = useState({ scale: 1, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    const content = contentRef.current
    if (!container || !content) return

    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const availableW = container.clientWidth
        const naturalH = content.offsetHeight
        const top = container.getBoundingClientRect().top
        const availableH = Math.max(200, window.innerHeight - top - VERTICAL_MARGIN)

        const widthScale = Math.min(1, availableW / A4_WIDTH)
        const singlePage = naturalH <= A4_HEIGHT + 4
        const scale = Math.min(widthScale, singlePage ? availableH / naturalH : 1)

        setDims({ scale, height: Math.round(naturalH * scale) })
      })
    }

    update()
    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(update)
      ro.observe(container)
      ro.observe(content)
    }
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', update)
      ro?.disconnect()
    }
  }, [])

  return (
    <div ref={containerRef} className={`w-full overflow-hidden ${className}`}>
      <div style={{ height: dims.height }}>
        <div
          ref={contentRef}
          style={{
            transform: `scale(${dims.scale})`,
            transformOrigin: 'top left',
            width: A4_WIDTH,
            marginLeft: (A4_WIDTH * dims.scale - A4_WIDTH) / 2,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
