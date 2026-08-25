import { useEffect } from 'react'

export function Builder() {
  useEffect(() => {
    document.title = 'PureCV Builder'
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.content = 'noindex, nofollow'
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold">Builder</h1>
      <p className="mt-2 text-gray-600">Form + preview will live here.</p>
    </main>
  )
}
