import { useResumeStore } from '../../stores/resumeStore'
import { Section } from '../../components/ui/section'
import { Textarea } from '../../components/ui/textarea'

export function SummarySection() {
  const summary = useResumeStore((s) => s.data.summary)
  const setSummary = useResumeStore((s) => s.setSummary)

  return (
    <Section title="Summary">
      <Textarea
        label="Professional summary"
        placeholder="A short intro that says who you are and what you've done — keep it to 2-3 lines."
        helperText="2–3 sentences works best. You can leave this empty."
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        rows={4}
      />
    </Section>
  )
}
