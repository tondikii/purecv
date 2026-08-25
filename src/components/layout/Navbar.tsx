import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function Navbar() {
  const { pathname } = useLocation()
  const isBuilder = pathname === '/builder'

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-neutral-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-neutral-900 text-xs font-bold text-white">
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
            className="rounded-sm bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            Open builder
          </Link>
        )}
      </div>
    </header>
  )
}
