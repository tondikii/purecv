import { Link, useLocation } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useMotionValueEvent } from 'motion/react'
import { useState } from 'react'

import { BuilderToolbar } from '../../features/builder/builder-toolbar'

import logo from '../../assets/logo.png'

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
          className="group flex items-center gap-1 font-bold tracking-tight text-neutral-900"
        >
          <img
            src={logo}
            alt="Prosume logo"
            className="h-10 w-10 rounded-md transition-transform group-hover:scale-105"
          />
          <span className="text-xl">Prosume</span>
        </Link>

        {isBuilder && <BuilderToolbar />}
      </div>
    </motion.header>
  )
}
