import { nanoid } from 'nanoid'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, Trash2 } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { ComboBox } from '../../components/ui/combobox'
import { DateField } from '../../components/ui/date-field'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { JOB_TITLES } from '../../data/options'
import { useResumeStore } from '../../stores/resumeStore'
import { ExperienceEntryAi } from './experience-entry-ai'

export function ExperienceSection() {
  const experience = useResumeStore((s) => s.data.experience)
  const addExperience = useResumeStore((s) => s.addExperience)
  const updateExperience = useResumeStore((s) => s.updateExperience)
  const removeExperience = useResumeStore((s) => s.removeExperience)

  const handleAdd = () => {
    const id = nanoid()
    addExperience(id)
    requestAnimationFrame(() => {
      const el = document.getElementById(`exp-${id}-role`) as HTMLInputElement | null
      el?.focus()
    })
  }

  return (
    <Section title="Experience">
      {experience.length === 0 ? (
        <p className="mb-2 text-xs text-neutral-500">No experience yet. Add your latest role.</p>
      ) : null}

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {experience.map((exp) => (
            <motion.div
              key={exp.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-sm border border-neutral-200 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[13px] font-semibold text-neutral-900">
                  {exp.role || 'Untitled role'}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeExperience(exp.id)}
                  aria-label="Remove experience"
                  className="text-neutral-400 hover:text-red-700"
                >
                  <Trash2 className="mr-1 h-3 w-3" />
                  Remove
                </Button>
              </div>

              <div className="grid gap-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <ComboBox
                    label="Role"
                    options={JOB_TITLES}
                    id={`exp-${exp.id}-role`}
                    value={exp.role}
                    onChange={(v) => updateExperience(exp.id, { role: v })}
                    placeholder="Product Marketing Manager"
                  />
                  <Input
                    label="Company"
                    value={exp.company}
                    onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                    placeholder="Northstar Labs"
                  />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <DateField
                    label="Start date"
                    value={exp.startDate}
                    onChange={(iso) => updateExperience(exp.id, { startDate: iso })}
                  />
                  <DateField
                    label="End date"
                    value={exp.endDate}
                    onChange={(iso) => updateExperience(exp.id, { endDate: iso })}
                  />
                </div>

                <ExperienceEntryAi experienceId={exp.id} />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Button onClick={handleAdd} className="mt-3">
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add experience
      </Button>
    </Section>
  )
}
