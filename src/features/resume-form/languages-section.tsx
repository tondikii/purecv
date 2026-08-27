import { AnimatePresence, motion } from 'motion/react'
import { Plus, X } from 'lucide-react'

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
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {languages.map((lang) => (
            <motion.div
              key={lang.id}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex gap-2"
            >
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
                className="h-7 w-7 shrink-0 p-0"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button onClick={addLanguage} className="mt-2">
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add language
      </Button>
    </Section>
  )
}
