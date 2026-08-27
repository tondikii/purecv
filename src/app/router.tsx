import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'

import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Toaster } from '../components/ui/toast'
import { ConfirmDialogHost } from '../components/ui/confirm-dialog'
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

function Shell() {
  const { pathname } = useLocation()
  const isLanding = pathname === '/'

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/builder" element={<Builder />} />
        </Routes>
      </div>
      {isLanding && <Footer />}
      <Toaster />
      <ConfirmDialogHost />
    </div>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<BuilderFallback />}>
        <Shell />
      </Suspense>
    </BrowserRouter>
  )
}
