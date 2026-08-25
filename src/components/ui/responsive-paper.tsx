import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// A4 width in px at 96dpi: 210mm ≈ 793.7px
const A4_WIDTH = 794

type ResponsivePaperProps = {
  children: ReactNode
  className?: string
}

/**
 * Scales the fixed-width (210mm) template previews down to fit the container
 * width, preserving the natural A4 layout while staying responsive on mobile.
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
        const available = container.clientWidth
        const scale = Math.min(1, available / A4_WIDTH)
        setDims({ scale, height: content.offsetHeight * scale })
      })
    }

    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(container)
    ro.observe(content)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  return (
    <div ref={containerRef} className={`w-full overflow-hidden ${className}`}>
      <div style={{ height: dims.height }} aria-hidden={dims.scale < 1 ? undefined : true}>
        <div
          ref={contentRef}
          style={{
            transform: `scale(${dims.scale})`,
            transformOrigin: 'top left',
            width: A4_WIDTH,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
