import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, FileText, WifiOff } from 'lucide-react'

import { demoResume } from '../../data/demoResume'
import { ResponsivePaper } from '../../components/ui/responsive-paper'
import { groupSkills } from '../../templates/types'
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
    <main className="bg-white">
      {/* Hero — left-right on desktop, stacked on mobile */}
      <section className="relative isolate flex min-h-0 items-center overflow-hidden bg-white px-6 py-12 md:min-h-[calc(100vh-3.5rem)] md:py-6">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#e5e5e5_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_45%_at_50%_0%,#000_70%,transparent_110%)]" />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-2">
          {/* Left: texts */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center md:text-left"
          >
            <p className="text-xs font-medium tracking-[0.14em] text-neutral-500">
              Free · No account · Works offline
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight text-neutral-900 md:text-[42px]">
              {seoConfig.title}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-neutral-600 md:mx-0">
              Build an ATS-ready resume. No sign-up, works offline.
            </p>
            <div className="mt-7">
              <Link
                to="/builder"
                className="group inline-flex items-center gap-2 rounded-sm bg-neutral-900 px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
              >
                Start your resume — free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>

          {/* Right: full sample resume — scales to fit mobile, static A4 on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-[420px] md:mx-0 md:ml-auto"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-sm border border-neutral-200 bg-white shadow-[0_16px_40px_-20px_rgba(0,0,0,0.15)] md:shadow-[0_20px_60px_-24px_rgba(0,0,0,0.15)]"
            >
              <ResponsivePaper className="p-1">
                <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  {/* A4 ratio: 794 × 1123px at 96dpi */}
                  <div className="min-h-[1123px] p-[14mm] text-[10pt] leading-[1.5] text-neutral-900">
                    <div className="border-b border-neutral-200 pb-[8px]">
                      <div className="text-[22pt] font-bold">{demoResume.personalInfo.name}</div>
                      <div className="text-[10pt] text-neutral-500">
                        {demoResume.personalInfo.title}
                      </div>
                      <div className="mt-[4px] flex flex-wrap gap-x-[8px] text-[8pt] text-neutral-500">
                        <span>{demoResume.personalInfo.email}</span>
                        <span>{demoResume.personalInfo.phone}</span>
                        <span>{demoResume.personalInfo.location}</span>
                        <span>{demoResume.personalInfo.website}</span>
                      </div>
                    </div>

                    {demoResume.summary && (
                      <div className="mb-[10px] mt-[10px]">
                        <div className="text-[10pt] font-bold uppercase tracking-[1px]">
                          Summary
                        </div>
                        <p className="mt-[3px]">{demoResume.summary}</p>
                      </div>
                    )}

                    <div className="mb-[10px]">
                      <div className="text-[10pt] font-bold uppercase tracking-[1px]">
                        Experience
                      </div>
                      {demoResume.experience.map((exp) => (
                        <div key={exp.id} className="mb-[8px] mt-[4px]">
                          <div className="text-[11pt] font-bold">
                            {exp.role} — {exp.company}
                          </div>
                          <div className="text-[8pt] text-neutral-500">
                            {exp.startDate} – {exp.endDate}
                          </div>
                          <ul className="ml-[10px] mt-[2px] list-disc text-[10pt]">
                            {exp.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {demoResume.education.length > 0 && (
                      <div className="mb-[10px]">
                        <div className="text-[10pt] font-bold uppercase tracking-[1px]">
                          Education
                        </div>
                        {demoResume.education.map((edu) => (
                          <div key={edu.id} className="mt-[4px]">
                            <div className="text-[11pt] font-bold">{edu.degree}</div>
                            <div className="text-[8pt] text-neutral-500">
                              {edu.institution} · {edu.startDate} – {edu.endDate}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {demoResume.skills.length > 0 && (
                      <div className="mb-[10px]">
                        <div className="text-[10pt] font-bold uppercase tracking-[1px]">Skills</div>
                        {groupSkills(demoResume.skills).map((g) => (
                          <p key={g.category} className="mt-[2px]">
                            <span className="font-semibold">{g.category}:</span>{' '}
                            {g.names.join(' · ')}
                          </p>
                        ))}
                      </div>
                    )}

                    {demoResume.languages.length > 0 && (
                      <div className="mb-[10px]">
                        <div className="text-[10pt] font-bold uppercase tracking-[1px]">
                          Languages
                        </div>
                        <p>
                          {demoResume.languages
                            .map((l) => `${l.name} (${l.proficiency})`)
                            .join(' · ')}
                        </p>
                      </div>
                    )}

                    {demoResume.projects.length > 0 && (
                      <div>
                        <div className="text-[10pt] font-bold uppercase tracking-[1px]">
                          Projects
                        </div>
                        {demoResume.projects.map((p) => (
                          <div key={p.id} className="mt-[4px]">
                            <div className="text-[11pt] font-bold">
                              {p.name}{' '}
                              <span className="text-[8pt] font-normal text-neutral-500">
                                — {p.link}
                              </span>
                            </div>
                            <p>{p.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </ResponsivePaper>
            </motion.div>
            <div className="pointer-events-none absolute -inset-3 -z-10 rounded-sm border border-dashed border-neutral-200" />
          </motion.div>
        </div>
      </section>

      {/* How it works — symmetric 3 steps */}
      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900">How it works</h2>
          <p className="mt-2 text-sm text-neutral-600">Three steps, under five minutes.</p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              n: '01',
              title: 'Fill the form',
              desc: 'Add experience, education, and skills. Autosaves as you type.',
            },
            {
              n: '02',
              title: 'Pick a template',
              desc: 'ATS Clean, Minimal, or Modern — switch instantly.',
            },
            { n: '03', title: 'Export PDF', desc: 'One click, A4, embedded fonts. No server.' },
          ].map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="rounded-sm border border-neutral-200 bg-white p-6 text-center"
            >
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-xs font-bold text-white">
                {s.n}
              </div>
              <h3 className="mt-3 text-sm font-semibold text-neutral-900">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features — 2 pillars, no redundancy */}
      <section className="mx-auto max-w-3xl px-6 pb-12">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            {
              icon: FileText,
              title: 'ATS-ready',
              desc: 'Clean layouts parsers read without tricks. No tables, no graphics in the PDF.',
            },
            {
              icon: WifiOff,
              title: 'Works offline',
              desc: 'After first visit, everything works with no internet. Your data never leaves the browser.',
            },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="flex gap-3 rounded-sm border border-neutral-200 bg-white p-5"
            >
              <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" />
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">{f.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 pb-12">
        <h2 className="text-center text-lg font-bold text-neutral-900">Questions, answered</h2>
        <div className="mt-6 space-y-4">
          {[
            {
              q: 'Is it really free and offline?',
              a: 'Yes. One visit loads the app. After that, it works with no internet. No account, no paywall.',
            },
            {
              q: 'Will my resume pass ATS?',
              a: 'ATS Clean and Minimal are single-column, no graphics, with selectable text — built to parse cleanly.',
            },
            {
              q: 'Where is my data stored?',
              a: 'Only in your browser (IndexedDB). We never see it. Clear your site data or use Export/Import JSON to back up.',
            },
          ].map((f) => (
            <motion.div
              key={f.q}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-sm border border-neutral-100 bg-neutral-50 p-4"
            >
              <h3 className="text-sm font-medium text-neutral-900">{f.q}</h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">{f.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl px-6 pb-16"
      >
        <div className="rounded-sm border border-neutral-900 bg-neutral-900 px-8 py-8 text-center text-white">
          <h2 className="text-xl font-bold tracking-tight">Ready to build?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-300">
            Free, offline, no account. Your next PDF is one click away.
          </p>
          <Link
            to="/builder"
            className="mt-5 inline-flex items-center gap-2 rounded-sm bg-white px-7 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
          >
            Start your resume — free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.section>
    </main>
  )
}
