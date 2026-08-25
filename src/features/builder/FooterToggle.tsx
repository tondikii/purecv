import { useResumeStore } from '../../stores/resumeStore'

export function FooterToggle() {
  const show = useResumeStore((s) => s.data.meta.showMadeWithPureCV)
  const setShow = useResumeStore((s) => s.setShowMadeWithPureCV)

  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={show}
        onChange={(e) => setShow(e.target.checked)}
        className="rounded border-gray-300"
      />
      <span>Include &ldquo;Made with PureCV&rdquo; footer</span>
      <span className="text-xs text-gray-500">(off by default)</span>
    </label>
  )
}
