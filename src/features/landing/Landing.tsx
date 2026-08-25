import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, FileText, Shield, WifiOff } from 'lucide-react'

import { seoConfig } from '../../lib/seo'

export function Landing() {
  useEffect(() => {
    document.title = seoConfig.title
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null
      if (!el) {
        el = document.createElement('meta')
        el.name = name
        document.head.appendChild(el)
      }
      el.content = content
    }
    const setOg = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute('property', property)
        document.head.appendChild(el)
      }
      el.content = content
    }
    setMeta('description', seoConfig.description)
    setMeta('robots', seoConfig.robots.landing)
    setOg('og:title', seoConfig.og.title)
    setOg('og:description', seoConfig.og.description)
    setOg('og:image', seoConfig.og.image)
    setOg('og:url', seoConfig.og.url)
    const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (canonical) canonical.href = seoConfig.canonical
  }, [])

  return (
    <main className="overflow-x-hidden bg-white">
      {/* Hero — full animated, monochrome Swiss, 21st.dev-inspired */}
      <section className="relative isolate overflow-hidden bg-white">
        {/* Animated grid background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:48px_48px]" />
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-white [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
          />
          {/* Subtle panning grid highlight */}
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_right,#17171708_1px,transparent_1px),linear-gradient(to_bottom,#17171708_1px,transparent_1px)] bg-[size:48px_48px]"
            animate={{ backgroundPosition: ['0px 0px', '48px 48px'] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <div className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
            {/* Left: copy */}
            <div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-sm font-semibold uppercase tracking-[0.14em] text-neutral-500"
              >
                Privacy-first · Offline-first · Free
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight text-neutral-900 md:text-[46px]"
              >
                {seoConfig.title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="mt-4 max-w-xl text-lg leading-relaxed text-neutral-600"
              >
                Build an ATS-ready resume in minutes. Your data never leaves your browser — no
                account, no uploads, works offline. Free forever.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.45 }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Link
                  to="/builder"
                  className="group inline-flex items-center gap-2 rounded-sm bg-neutral-900 px-7 py-3.5 text-base font-medium text-white transition-all hover:bg-neutral-800 hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
                >
                  Start your resume — free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <span className="text-xs text-neutral-500">No sign-up · Exports to PDF</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-6 flex flex-wrap gap-2 text-xs text-neutral-500"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-neutral-900" />
                  ATS parsers read every word
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1">
                  <Shield className="h-3 w-3" />
                  Zero tracking
                </span>
              </motion.div>
            </div>

            {/* Right: floating resume mockup — full animated */}
            <motion.div
              initial={{ opacity: 0, y: 16, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto w-full max-w-[420px]"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative rounded-sm border border-neutral-200 bg-white p-6 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.18)]"
              >
                {/* Resume header mock */}
                <div className="border-b border-neutral-100 pb-4">
                  <div className="h-3 w-32 bg-neutral-900" />
                  <div className="mt-2 h-2 w-48 bg-neutral-300" />
                  <div className="mt-3 flex gap-2 text-[10px] text-neutral-500">
                    <span>alex@example.com</span>
                    <span>·</span>
                    <span>Toronto, CA</span>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-neutral-900">
                      Experience
                    </div>
                    <div className="mt-2 h-2 w-full bg-neutral-100" />
                    <div className="mt-1.5 h-2 w-5/6 bg-neutral-100" />
                    <div className="mt-1 h-2 w-4/6 bg-neutral-100" />
                  </div>
                  <div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-neutral-900">
                      Education
                    </div>
                    <div className="mt-2 h-2 w-3/4 bg-neutral-100" />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <span className="rounded-full bg-neutral-900 px-2 py-1 text-[10px] font-medium text-white">
                      React
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] text-neutral-700">
                      Spring Boot
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] text-neutral-700">
                      PostgreSQL
                    </span>
                  </div>
                </div>

                {/* Floating badge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9, duration: 0.4 }}
                  className="absolute -right-3 -top-3 rounded-sm border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium shadow-sm"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    Offline ready
                  </span>
                </motion.div>
              </motion.div>

              {/* Decorative grid behind */}
              <div className="pointer-events-none absolute -inset-3 -z-10 rounded-sm border border-dashed border-neutral-200" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features — staggered scroll reveal */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Shield,
              title: 'Your resume, on your device',
              desc: 'Everything you type lives in your browser. We never see it. No account, no tracking.',
            },
            {
              icon: FileText,
              title: 'ATS-ready templates',
              desc: 'Single-column layouts built so parsers read every word cleanly — no tables, no graphics tricks.',
            },
            {
              icon: WifiOff,
              title: 'Works offline, no account needed',
              desc: 'One visit is enough — the app keeps working with no internet. Export to PDF with one click.',
            },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="rounded-sm border border-neutral-200 bg-white p-6 transition-colors hover:border-neutral-300"
            >
              <f.icon className="h-5 w-5 text-neutral-900" />
              <h2 className="mt-3 text-base font-semibold text-neutral-900">{f.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA — full animated on scroll */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-6xl px-6 pb-16"
      >
        <div className="rounded-sm border border-neutral-900 bg-neutral-900 p-8 text-center text-white">
          <h2 className="text-2xl font-bold tracking-tight">Ready to build your resume?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-300">
            Free, offline, no account. Your next ATS-ready PDF is one click away.
          </p>
          <Link
            to="/builder"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-white px-8 py-3 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
          >
            Start your resume — free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.section>
    </main>
  )
}
