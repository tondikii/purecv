import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export function Landing() {
  useEffect(() => {
    document.title = 'PureCV — Free, Offline Resume Builder That Stays on Your Device'
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.content = 'index, follow'
    const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (canonical) canonical.href = window.location.origin + '/'
  }, [])

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-12">
        <h1 className="text-4xl font-bold">
          PureCV — Free, Offline Resume Builder That Stays on Your Device
        </h1>
        <p className="mt-3 text-lg text-gray-600">
          Build an ATS-ready resume in minutes. Your data never leaves your browser — no account, no
          uploads, works offline. Free forever.
        </p>
        <Link
          to="/builder"
          className="mt-6 inline-block rounded bg-gray-900 px-6 py-3 text-white hover:bg-gray-800"
        >
          Start your resume — free
        </Link>
      </header>
      <section>
        <h2 className="text-2xl font-semibold">Your resume, on your device</h2>
        <p className="mt-2 text-gray-600">
          Everything you type lives in your browser. We never see it.
        </p>
      </section>
    </main>
  )
}
