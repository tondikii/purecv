import { nanoid } from 'nanoid'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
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
        <p className="mb-3 text-sm text-gray-500">
          Nothing here yet. Add your most recent role — you can reorder them later.
        </p>
      ) : null}

      <div className="space-y-6">
        {experience.map((exp) => (
          <div key={exp.id} className="rounded border border-gray-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Role</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeExperience(exp.id)}
                aria-label="Remove experience"
              >
                Remove
              </Button>
            </div>
            <div className="grid gap-3">
              <Input
                label="Role"
                id={`exp-${exp.id}-role`}
                value={exp.role}
                onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                placeholder="Product Marketing Manager"
              />
              <Input
                label="Company"
                value={exp.company}
                onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                placeholder="Northstar Labs"
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Start date"
                  type="month"
                  value={exp.startDate}
                  onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                />
                <Input
                  label="End date"
                  type="month"
                  value={exp.endDate}
                  onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
                />
              </div>

              <div>
                <p className="mb-1 text-sm font-medium text-gray-900">Achievements</p>
                <div className="space-y-2">
                  {exp.bullets.map((bullet, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input
                        label={`Achievement ${idx + 1}`}
                        id={`exp-${exp.id}-bullet-${idx}`}
                        value={bullet}
                        onChange={(e) => updateBullet(exp.id, idx, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addBullet(exp.id)
                            requestAnimationFrame(() => {
                              document.getElementById(`exp-${exp.id}-bullet-${idx + 1}`)?.focus()
                            })
                          }
                        }}
                        placeholder="Grew newsletter open rate by 22%"
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeBullet(exp.id, idx)}
                        aria-label="Remove bullet"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => addBullet(exp.id)}
                >
                  Add bullet
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleAdd} className="mt-4">
        Add experience
      </Button>
    </Section>
  )
}
