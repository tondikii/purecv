import { useResumeStore } from '../../stores/resumeStore'
import { Section } from '../../components/ui/section'
import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'

export function SummarySection() {
  const summary = useResumeStore((s) => s.data.summary)
  const setSummary = useResumeStore((s) => s.setSummary)

  return (
    <Section title="Summary">
      <AutoGrowTextarea
        aria-label="Professional summary"
        placeholder="A short intro that says who you are and what you've done — keep it to 2-3 lines."
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        minRows={3}
      />
      <p className="mt-1 text-xs text-neutral-500">
        2–3 sentences works best. You can leave this empty.
      </p>
    </Section>
  )
}
