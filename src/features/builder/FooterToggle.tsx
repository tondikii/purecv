import { useResumeStore } from '../../stores/resumeStore'

export function FooterToggle() {
  const show = useResumeStore((s) => s.data.meta.showMadeWithProsume)
  const setShow = useResumeStore((s) => s.setShowMadeWithProsume)

  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={show}
        onChange={(e) => setShow(e.target.checked)}
        className="h-4 w-4 rounded-sm border-neutral-300 bg-white text-neutral-900 accent-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1"
      />
      <span>Include &ldquo;Made with Prosume&rdquo; footer</span>
      <span className="text-xs text-gray-500">(off by default)</span>
    </label>
  )
}
