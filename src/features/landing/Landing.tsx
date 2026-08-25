import { useEffect } from 'react'
import { Link } from 'react-router-dom'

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
    // JSON-LD is static in index.html; no need to update via JS
  }, [])

  return (
    <main className="bg-gradient-to-b from-neutral-50 to-white">
      <div className="mx-auto max-w-5xl px-6 py-16">
        <header className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-neutral-700">
            Privacy-first · Offline-first · Free
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold leading-tight">
            {seoConfig.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
            Build an ATS-ready resume in minutes. Your data never leaves your browser — no account,
            no uploads, works offline. Free forever.
          </p>
          <Link
            to="/builder"
            className="mt-8 inline-block rounded-sm bg-neutral-900 px-8 py-3.5 text-base font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            Start your resume — free
          </Link>
        </header>

        <section className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-neutral-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Your resume, on your device</h2>
            <p className="mt-2 text-sm text-gray-600">
              Everything you type lives in your browser. We never see it.
            </p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white p-6">
            <h2 className="text-lg font-semibold">ATS-ready templates</h2>
            <p className="mt-2 text-sm text-gray-600">
              Single-column layouts built so parsers read every word cleanly.
            </p>
          </div>
          <div className="rounded-lg border border-neutral-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Works offline, no account needed</h2>
            <p className="mt-2 text-sm text-gray-600">
              One visit is enough — the app keeps working with no internet.
            </p>
          </div>
        </section>

        <section className="mt-16 rounded-lg border border-neutral-900 bg-neutral-900 p-8 text-center text-white">
          <h2 className="text-2xl font-bold">Ready to build your resume?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-300">
            Free, offline, no account. Your next ATS-ready PDF is one click away.
          </p>
          <Link
            to="/builder"
            className="mt-6 inline-block rounded-sm bg-white px-8 py-3 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
          >
            Start your resume — free
          </Link>
        </section>
      </div>
    </main>
  )
}
