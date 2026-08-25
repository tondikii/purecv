import { Button } from '../../components/ui/button'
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
        <p className="mb-3 text-sm text-gray-500">Add your education — most recent first.</p>
      ) : null}
      <div className="space-y-4">
        {education.map((edu) => (
          <div key={edu.id} className="rounded border border-gray-200 p-4">
            <div className="mb-3 flex justify-between">
              <h3 className="text-sm font-semibold">Education</h3>
              <Button variant="ghost" size="sm" onClick={() => removeEducation(edu.id)}>
                Remove
              </Button>
            </div>
            <div className="grid gap-3">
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
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Start date"
                  placeholder="2015-09"
                  value={edu.startDate}
                  onChange={(e) => updateEducation(edu.id, { startDate: e.target.value })}
                />
                <Input
                  label="End date"
                  placeholder="2019-05"
                  value={edu.endDate}
                  onChange={(e) => updateEducation(edu.id, { endDate: e.target.value })}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <Button onClick={addEducation} className="mt-4">
        Add education
      </Button>
    </Section>
  )
}
