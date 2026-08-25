export function Footer() {
  return (
    <footer className="border-t border-neutral-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-neutral-400 md:flex-row">
        <span>© {new Date().getFullYear()} PureCV — your data stays on your device.</span>
        <span className="text-neutral-300">Free · Offline · No account</span>
      </div>
    </footer>
  )
}
