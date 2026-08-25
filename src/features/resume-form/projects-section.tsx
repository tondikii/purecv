import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { Textarea } from '../../components/ui/textarea'
import { useResumeStore } from '../../stores/resumeStore'

export function ProjectsSection() {
  const projects = useResumeStore((s) => s.data.projects)
  const addProject = useResumeStore((s) => s.addProject)
  const updateProject = useResumeStore((s) => s.updateProject)
  const removeProject = useResumeStore((s) => s.removeProject)

  return (
    <Section title="Projects">
      <div className="space-y-4">
        {projects.map((proj) => (
          <div key={proj.id} className="rounded border border-gray-200 p-4">
            <div className="mb-3 flex justify-between">
              <h3 className="text-sm font-semibold">Project</h3>
              <Button variant="ghost" size="sm" onClick={() => removeProject(proj.id)}>
                Remove
              </Button>
            </div>
            <div className="grid gap-3">
              <Input
                label="Name"
                value={proj.name}
                onChange={(e) => updateProject(proj.id, { name: e.target.value })}
                placeholder="Analytics 2.0 Launch Hub"
              />
              <Input
                label="Link"
                value={proj.link}
                onChange={(e) => updateProject(proj.id, { link: e.target.value })}
                placeholder="https://example.com"
                type="url"
              />
              <Textarea
                label="Description"
                value={proj.description}
                onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                placeholder="Single page that kept sales, support and product on same story."
                rows={2}
              />
            </div>
          </div>
        ))}
      </div>
      <Button onClick={addProject} className="mt-3">
        Add project
      </Button>
    </Section>
  )
}
