import { useRef, useEffect } from 'react'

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

  const lastAddedRef = useRef<string | null>(null)
  const prevLengthRef = useRef(experience.length)

  useEffect(() => {
    if (experience.length > prevLengthRef.current) {
      const last = experience[experience.length - 1]
      lastAddedRef.current = last.id
      // focus the role input of new entry on next tick
      requestAnimationFrame(() => {
        const el = document.getElementById(`exp-${last.id}-role`) as HTMLInputElement | null
        el?.focus()
      })
    }
    prevLengthRef.current = experience.length
  }, [experience])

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
                  placeholder="2021-06"
                  value={exp.startDate}
                  onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                />
                <Input
                  label="End date"
                  placeholder="2024-02"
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
                        value={bullet}
                        onChange={(e) => updateBullet(exp.id, idx, e.target.value)}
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

      <Button onClick={addExperience} className="mt-4">
        Add experience
      </Button>
    </Section>
  )
}
