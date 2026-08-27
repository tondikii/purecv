import { nanoid } from 'nanoid'
import { Plus, Trash2 } from 'lucide-react'

import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'
import { Button } from '../../components/ui/button'
import { ComboBox } from '../../components/ui/combobox'
import { DateField } from '../../components/ui/date-field'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { JOB_TITLES } from '../../data/options'
import { useResumeStore } from '../../stores/resumeStore'

export function ExperienceSection() {
  const experience = useResumeStore((s) => s.data.experience)
  const addExperience = useResumeStore((s) => s.addExperience)
  const updateExperience = useResumeStore((s) => s.updateExperience)
  const removeExperience = useResumeStore((s) => s.removeExperience)
  const addBullet = useResumeStore((s) => s.addBullet)
  const updateBullet = useResumeStore((s) => s.updateBullet)
  const removeBullet = useResumeStore((s) => s.removeBullet)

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
        <p className="mb-3 text-sm text-neutral-500">No experience yet. Add your latest role.</p>
      ) : null}

      <div className="space-y-4">
        {experience.map((exp) => (
          <div key={exp.id} className="rounded-sm border border-neutral-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-900">
                {exp.role || 'Untitled role'}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeExperience(exp.id)}
                aria-label="Remove experience"
                className="text-neutral-400 hover:text-red-700"
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                Remove
              </Button>
            </div>

            <div className="grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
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

              <div className="grid gap-3 sm:grid-cols-2">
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

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-neutral-900">Achievements</p>
                  <span className="text-xs text-neutral-400">
                    {exp.bullets.length} {exp.bullets.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="space-y-2">
                  {exp.bullets.map((bullet, idx) => (
                    <div key={idx} className="group flex w-full items-start gap-2">
                      <span
                        aria-hidden
                        className="mt-[13px] h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400"
                      />
                      <AutoGrowTextarea
                        aria-label={`Achievement ${idx + 1}`}
                        id={`exp-${exp.id}-bullet-${idx}`}
                        value={bullet}
                        onChange={(e) => updateBullet(exp.id, idx, e.target.value)}
                        onEnter={() => {
                          addBullet(exp.id)
                          requestAnimationFrame(() => {
                            document.getElementById(`exp-${exp.id}-bullet-${idx + 1}`)?.focus()
                          })
                        }}
                        placeholder="Grew newsletter open rate by 22%"
                        className="flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => removeBullet(exp.id, idx)}
                        aria-label={`Remove achievement ${idx + 1}`}
                        className="mt-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-300 opacity-0 transition-all hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => addBullet(exp.id)}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add achievement
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleAdd} className="mt-4">
        <Plus className="mr-1 h-4 w-4" />
        Add experience
      </Button>
    </Section>
  )
}
