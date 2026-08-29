import { AnimatePresence, motion } from 'motion/react'
import { Plus, Trash2 } from 'lucide-react'

import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'
import { Button } from '../../components/ui/button'
import { ComboBox } from '../../components/ui/combobox'
import { DateField } from '../../components/ui/date-field'
import { Section } from '../../components/ui/section'
import { DEGREES, INSTITUTIONS } from '../../data/options'
import { useResumeStore } from '../../stores/resumeStore'

export function EducationSection() {
  const education = useResumeStore((s) => s.data.education)
  const addEducation = useResumeStore((s) => s.addEducation)
  const updateEducation = useResumeStore((s) => s.updateEducation)
  const removeEducation = useResumeStore((s) => s.removeEducation)
  const addEducationBullet = useResumeStore((s) => s.addEducationBullet)
  const updateEducationBullet = useResumeStore((s) => s.updateEducationBullet)
  const removeEducationBullet = useResumeStore((s) => s.removeEducationBullet)

  return (
    <Section title="Education">
      {education.length === 0 ? (
        <p className="mb-2 text-xs text-neutral-500">Add your education — most recent first.</p>
      ) : null}
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {education.map((edu) => (
            <motion.div
              key={edu.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-sm border border-neutral-200 p-3"
            >
              <div className="mb-2 flex justify-between">
                <h3 className="text-[13px] font-semibold text-neutral-900">
                  {edu.degree || 'Untitled'}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEducation(edu.id)}
                  className="text-neutral-400 hover:text-red-700"
                >
                  <Trash2 className="mr-1 h-3 w-3" />
                  Remove
                </Button>
              </div>
              <div className="grid gap-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <ComboBox
                    label="Degree"
                    options={DEGREES}
                    value={edu.degree}
                    onChange={(v) => updateEducation(edu.id, { degree: v })}
                    placeholder="B.A. Communications"
                  />
                  <ComboBox
                    label="Institution"
                    options={INSTITUTIONS}
                    value={edu.institution}
                    onChange={(v) => updateEducation(edu.id, { institution: v })}
                    placeholder="University of Toronto"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <DateField
                    label="Start date"
                    value={edu.startDate}
                    onChange={(iso) => updateEducation(edu.id, { startDate: iso })}
                  />
                  <DateField
                    label="End date"
                    value={edu.endDate}
                    onChange={(iso) => updateEducation(edu.id, { endDate: iso })}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <p className="text-xs font-medium text-neutral-900">Achievements</p>
                    <span className="text-[11px] text-neutral-400">
                      {edu.bullets.length} {edu.bullets.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <AnimatePresence initial={false}>
                      {edu.bullets.map((bullet, idx) => (
                        <motion.div
                          key={idx}
                          layout
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 8 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="group relative w-full"
                        >
                          <AutoGrowTextarea
                            aria-label={`Achievement ${idx + 1}`}
                            id={`edu-${edu.id}-bullet-${idx}`}
                            value={bullet}
                            onChange={(e) => updateEducationBullet(edu.id, idx, e.target.value)}
                            onEnter={() => {
                              addEducationBullet(edu.id)
                              requestAnimationFrame(() => {
                                document.getElementById(`edu-${edu.id}-bullet-${idx + 1}`)?.focus()
                              })
                            }}
                            placeholder="Dean's List, 2016–2018"
                            inputClassName="pr-8"
                          />
                          <button
                            type="button"
                            onClick={() => removeEducationBullet(edu.id, idx)}
                            aria-label={`Remove achievement ${idx + 1}`}
                            className="absolute right-1 top-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-300 opacity-0 transition-all hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-2"
                    onClick={() => addEducationBullet(edu.id)}
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Add achievement
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button onClick={addEducation} className="mt-2">
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add education
      </Button>
    </Section>
  )
}
