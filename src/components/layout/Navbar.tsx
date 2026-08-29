import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useMotionValueEvent } from 'motion/react'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'

export function Navbar() {
  const { pathname } = useLocation()
  const isBuilder = pathname === '/builder'
  const reduce = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  return (
    <motion.header
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`sticky top-0 z-30 border-b bg-white/85 backdrop-blur-md transition-shadow duration-300 ${
        scrolled
          ? 'border-neutral-200/90 shadow-[0_8px_24px_-16px_rgba(0,0,0,0.2)]'
          : 'border-neutral-200/80'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6 xl:max-w-7xl 2xl:max-w-[1480px]">
        <Link
          to="/"
          className="group flex items-center gap-2 font-bold tracking-tight text-neutral-900"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-900 text-xs font-bold text-white transition-colors group-hover:bg-neutral-700">
            PC
          </span>
          PureCV
        </Link>

        {isBuilder ? (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-neutral-600 transition-colors hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        ) : (
          <Link
            to="/builder"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-neutral-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            Open builder
          </Link>
        )}
      </div>
    </motion.header>
  )
}
