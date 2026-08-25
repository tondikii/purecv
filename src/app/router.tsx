import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { Landing } from '../features/landing/Landing'

const Builder = lazy(() =>
  import('../features/builder/Builder').then((m) => ({ default: m.Builder })),
)

function BuilderFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-neutral-400">
      Loading…
    </div>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<BuilderFallback />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/builder" element={<Builder />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
