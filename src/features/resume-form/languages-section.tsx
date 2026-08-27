import { Button } from '../../components/ui/button'
import { ComboBox } from '../../components/ui/combobox'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'
import { LANGUAGES, PROFICIENCY_LEVELS } from '../../data/options'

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
              <ComboBox
                label="Language"
                options={LANGUAGES}
                value={lang.name}
                onChange={(v) => updateLanguage(lang.id, { name: v })}
                placeholder="English"
              />
            </div>
            <div className="flex-1">
              <ComboBox
                label="Proficiency"
                options={PROFICIENCY_LEVELS}
                value={lang.proficiency}
                onChange={(v) => updateLanguage(lang.id, { proficiency: v })}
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
