import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  Download,
  FileCheck2,
  LayoutTemplate,
  ListChecks,
  PenLine,
  Save,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { demoResume, loadDemoResume } from '../../data/demoResume'
import { ResponsivePaper } from '../../components/ui/responsive-paper'
import { AtsCleanPreview } from '../../templates/ats-clean/AtsCleanPreview'
import { seoConfig } from '../../lib/seo'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

/** Scroll-reveal wrapper that respects prefers-reduced-motion. */
function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const STEPS = [
  {
    n: '01',
    icon: PenLine,
    title: 'Tell it about your work',
    desc: 'Roles, school, skills — in your own words.',
  },
  {
    n: '02',
    icon: LayoutTemplate,
    title: 'Pick a look',
    desc: 'ATS Clean, Minimal, or Modern. The preview updates as you edit.',
  },
  {
    n: '03',
    icon: Download,
    title: 'Grab the PDF',
    desc: 'One click, a clean A4 page, ready to send.',
  },
]

const FEATURES = [
  {
    icon: FileCheck2,
    title: 'ATS-friendly',
    desc: 'Scanners read it cleanly — one column, real selectable text, no clutter.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    desc: "No account to make, nothing tracked or sold. It's just your resume.",
  },
  {
    icon: Save,
    title: 'Autosaves as you type',
    desc: "There's no save button to forget. Close the tab and it's still there.",
  },
]

const AI_FEATURES = [
  {
    icon: PenLine,
    title: 'A summary in your voice',
    desc: 'It reads your jobs and skills, then drafts an opener that sounds like you.',
  },
  {
    icon: ListChecks,
    title: 'Bullets that hit harder',
    desc: 'Rough notes become clean, results-first lines for each role.',
  },
  {
    icon: UserRoundCheck,
    title: 'From your real background',
    desc: 'Suggestions draw on your skills and roles together — not recycled filler.',
  },
]

const FAQ = [
  {
    q: 'Will my resume get through ATS?',
    a: "One column of real, selectable text. No tables, no images, no text-as-picture — that's exactly what scanners expect.",
  },
  {
    q: 'How does the AI writing work?',
    a: 'A suggestion shows up in the form and you decide — keep it or discard it. Nothing changes until you accept.',
  },
  {
    q: 'Where is my data stored?',
    a: "In your browser's IndexedDB, same as your other site data. Nothing syncs to a server, and you can export a JSON backup any time.",
  },
]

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

  const reduce = useReducedMotion()
  const navigate = useNavigate()

  const handleStartFromSample = async () => {
    await loadDemoResume()
    navigate('/builder')
  }

  const heroContainer = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.08 } },
  }
  const heroItem = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 16 },
    show: reduce ? { opacity: 1 } : { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  }

  return (
    <main className="bg-white">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden bg-white">
        {/* ambient background: dot grid + soft radial glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#e5e5e5_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_60%,transparent_110%)]"
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-neutral-100/70 blur-3xl"
          animate={reduce ? undefined : { opacity: [0.55, 1, 0.55], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-20 lg:py-24 xl:max-w-7xl xl:gap-16 xl:py-28 2xl:max-w-[1480px] 3xl:max-w-[1600px]">
          {/* Left: copy */}
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="show"
            className="text-center md:text-left"
          >
            <motion.div
              variants={heroItem}
              className="flex flex-wrap items-center justify-center gap-2 md:justify-start"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-900 bg-neutral-900 px-3 py-1 text-xs font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
                <Sparkles className="h-3 w-3" aria-hidden />
                AI-powered
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                Works offline
              </span>
            </motion.div>

            <motion.h1
              variants={heroItem}
              className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-neutral-900 md:text-[46px] xl:text-[54px] 2xl:text-[58px]"
            >
              <span className="block">{`${seoConfig.title.split(' — ')[0]} — `}</span>
              <span className="block text-neutral-500">
                {seoConfig.title.split(' — ')[1] ?? ''}
              </span>
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-600 md:mx-0 xl:max-w-2xl xl:text-lg"
            >
              Type it the way you remember it. Prosume does the tidying and the layout.
            </motion.p>

            <motion.div
              variants={heroItem}
              className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start"
            >
              <Link
                to="/builder"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.3),0_8px_20px_-8px_rgba(0,0,0,0.4)] transition-all duration-200 hover:bg-neutral-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 sm:w-auto"
              >
                Start your resume — free
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
              <button
                type="button"
                onClick={handleStartFromSample}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-7 py-3.5 text-sm font-medium text-neutral-900 transition-all duration-200 hover:border-neutral-400 hover:bg-neutral-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 sm:w-auto"
              >
                Start from a sample
              </button>
            </motion.div>
          </motion.div>

          {/* Right: clean A4 sample preview — nothing overlapping it */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
            className="relative mx-auto w-full max-w-[350px] md:max-w-[460px] xl:max-w-[540px] 2xl:max-w-[560px]"
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="overflow-hidden rounded-lg border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05),0_24px_48px_-24px_rgba(0,0,0,0.18)]">
                {/* the real ATS Clean template at true A4 — identical to the builder preview and PDF */}
                <ResponsivePaper className="p-1" fitHeight={false}>
                  <AtsCleanPreview data={demoResume} nameAs="p" />
                </ResponsivePaper>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section className="mx-auto max-w-5xl px-6 py-20 md:py-24 xl:max-w-6xl 3xl:max-w-[1280px]">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl xl:text-[40px]">
            Three steps
          </h2>
        </Reveal>

        <div className="relative mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08}>
              <div className="group relative h-full rounded-xl border border-neutral-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_16px_32px_-20px_rgba(0,0,0,0.2)]">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-900 text-white transition-all duration-300 group-hover:scale-110 group-hover:bg-neutral-700">
                    <s.icon className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <span className="text-3xl font-bold tracking-tight text-neutral-100 transition-colors duration-300 group-hover:text-neutral-300">
                    {s.n}
                  </span>
                </div>
                <h3 className="mt-5 text-sm font-semibold text-neutral-900">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="border-y border-neutral-100 bg-neutral-50/60">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24 xl:max-w-6xl 3xl:max-w-[1280px]">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
              Why Prosume
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl xl:text-[40px]">
              The essentials
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <div className="group h-full rounded-xl border border-neutral-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_16px_32px_-20px_rgba(0,0,0,0.2)]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-900 transition-all duration-300 group-hover:scale-110 group-hover:border-neutral-300">
                    <f.icon className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-sm font-semibold text-neutral-900">{f.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ AI WRITING ============ */}
      <section className="mx-auto max-w-5xl px-6 py-20 md:py-24 xl:max-w-6xl 3xl:max-w-[1280px]">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            AI writing
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl xl:text-[40px]">
            What it writes
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {AI_FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="group h-full rounded-xl border border-neutral-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_16px_32px_-20px_rgba(0,0,0,0.2)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-900 text-white transition-all duration-300 group-hover:scale-110 group-hover:bg-neutral-700">
                  <f.icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <h3 className="mt-5 text-sm font-semibold text-neutral-900">{f.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="mx-auto max-w-3xl px-6 py-20 md:py-24 xl:max-w-4xl">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">FAQ</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl xl:text-[40px]">
            Questions, answered
          </h2>
        </Reveal>
        <div className="mt-10 space-y-3">
          {FAQ.map((f, i) => (
            <Reveal key={f.q} delay={i * 0.06}>
              <div className="rounded-xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-300">
                <h3 className="text-sm font-semibold text-neutral-900">{f.q}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{f.a}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ BOTTOM CTA ============ */}
      <section className="mx-auto max-w-5xl px-6 pb-24 xl:max-w-6xl 3xl:max-w-[1280px]">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-neutral-900 px-8 py-14 text-center text-white">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.08]"
            />
            <div className="relative">
              <h2 className="mx-auto mt-3 max-w-xl text-3xl font-bold tracking-tight md:text-4xl xl:text-[40px]">
                Start with your most recent role.
              </h2>
              <Link
                to="/builder"
                className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-7 py-3.5 text-sm font-semibold text-neutral-900 transition-all duration-200 hover:bg-neutral-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
              >
                Open the builder
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  )
}
