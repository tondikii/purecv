import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'

export function SkillsSection() {
  const skills = useResumeStore((s) => s.data.skills)
  const addSkill = useResumeStore((s) => s.addSkill)
  const updateSkill = useResumeStore((s) => s.updateSkill)
  const removeSkill = useResumeStore((s) => s.removeSkill)

  return (
    <Section title="Skills">
      <div className="space-y-3">
        {skills.map((sk) => (
          <div key={sk.id} className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                label="Skill"
                value={sk.name}
                onChange={(e) => updateSkill(sk.id, { name: e.target.value })}
                placeholder="Product positioning"
              />
            </div>
            <div className="w-32">
              <label
                htmlFor={`skill-${sk.id}-level`}
                className="block text-sm font-medium text-gray-900"
              >
                Level
              </label>
              <input
                id={`skill-${sk.id}-level`}
                type="range"
                min={1}
                max={5}
                value={sk.level}
                onChange={(e) => updateSkill(sk.id, { level: Number(e.target.value) })}
                className="w-full"
                aria-valuenow={sk.level}
                aria-valuemin={1}
                aria-valuemax={5}
                aria-label={`Skill level for ${sk.name || 'unnamed skill'}`}
              />
              <div className="text-center text-xs text-gray-500">{sk.level}/5</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeSkill(sk.id)}
              aria-label="Remove skill"
            >
              ×
            </Button>
          </div>
        ))}
      </div>
      <Button onClick={addSkill} className="mt-3">
        Add skill
      </Button>
    </Section>
  )
}
