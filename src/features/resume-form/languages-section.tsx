import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'

export function LanguagesSection() {
  const languages = useResumeStore((s) => s.data.languages)
  const addLanguage = useResumeStore((s) => s.addLanguage)
  const updateLanguage = useResumeStore((s) => s.updateLanguage)
  const removeLanguage = useResumeStore((s) => s.removeLanguage)

  return (
    <Section title="Languages">
      <div className="space-y-3">
        {languages.map((lang) => (
          <div key={lang.id} className="flex gap-2">
            <div className="flex-1">
              <Input
                label="Language"
                value={lang.name}
                onChange={(e) => updateLanguage(lang.id, { name: e.target.value })}
                placeholder="English"
              />
            </div>
            <div className="flex-1">
              <Input
                label="Proficiency"
                value={lang.proficiency}
                onChange={(e) => updateLanguage(lang.id, { proficiency: e.target.value })}
                placeholder="Native"
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeLanguage(lang.id)}
              aria-label="Remove language"
            >
              ×
            </Button>
          </div>
        ))}
      </div>
      <Button onClick={addLanguage} className="mt-3">
        Add language
      </Button>
    </Section>
  )
}
