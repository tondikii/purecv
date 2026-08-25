import { Plus, Trash2 } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { DateField } from '../../components/ui/date-field'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'

export function EducationSection() {
  const education = useResumeStore((s) => s.data.education)
  const addEducation = useResumeStore((s) => s.addEducation)
  const updateEducation = useResumeStore((s) => s.updateEducation)
  const removeEducation = useResumeStore((s) => s.removeEducation)

  return (
    <Section title="Education">
      {education.length === 0 ? (
        <p className="mb-3 text-sm text-neutral-500">Add your education — most recent first.</p>
      ) : null}
      <div className="space-y-4">
        {education.map((edu) => (
          <div key={edu.id} className="rounded-sm border border-neutral-200 p-4">
            <div className="mb-3 flex justify-between">
              <h3 className="text-sm font-semibold text-neutral-900">{edu.degree || 'Untitled'}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeEducation(edu.id)}
                className="text-neutral-400 hover:text-red-700"
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                Remove
              </Button>
            </div>
            <div className="grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Degree"
                  value={edu.degree}
                  onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                  placeholder="B.A. Communications"
                />
                <Input
                  label="Institution"
                  value={edu.institution}
                  onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                  placeholder="University of Toronto"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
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
            </div>
          </div>
        ))}
      </div>
      <Button onClick={addEducation} className="mt-3">
        <Plus className="mr-1 h-4 w-4" />
        Add education
      </Button>
    </Section>
  )
}
