import { useResumeStore } from '../../stores/resumeStore'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'

export function PersonalInfoSection() {
  const personalInfo = useResumeStore((s) => s.data.personalInfo)
  const setPersonalInfo = useResumeStore((s) => s.setPersonalInfo)

  const emailError =
    personalInfo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email)
      ? "That email doesn't look right. Check for a typo?"
      : undefined

  return (
    <Section title="Personal Info">
      <div className="grid gap-4">
        <Input
          label="Full name"
          placeholder="Alex Morgan"
          value={personalInfo.name}
          onChange={(e) => setPersonalInfo({ name: e.target.value })}
        />
        <Input
          label="Title"
          placeholder="Product Marketing Manager"
          value={personalInfo.title}
          onChange={(e) => setPersonalInfo({ title: e.target.value })}
        />
        <Input
          label="Email"
          placeholder="alex@example.com"
          value={personalInfo.email}
          onChange={(e) => setPersonalInfo({ email: e.target.value })}
          error={emailError}
          type="email"
        />
        <Input
          label="Phone"
          placeholder="+1 (416) 555-0142"
          value={personalInfo.phone}
          onChange={(e) => setPersonalInfo({ phone: e.target.value })}
          type="tel"
        />
        <Input
          label="Location"
          placeholder="Toronto, Canada"
          value={personalInfo.location}
          onChange={(e) => setPersonalInfo({ location: e.target.value })}
        />
        <Input
          label="Website"
          placeholder="alexmorgan.design"
          value={personalInfo.website}
          onChange={(e) => setPersonalInfo({ website: e.target.value })}
          type="url"
        />
      </div>
    </Section>
  )
}
