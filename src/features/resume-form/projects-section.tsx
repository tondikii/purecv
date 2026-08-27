import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'

import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'

export function ProjectsSection() {
  const projects = useResumeStore((s) => s.data.projects)
  const addProject = useResumeStore((s) => s.addProject)
  const updateProject = useResumeStore((s) => s.updateProject)
  const removeProject = useResumeStore((s) => s.removeProject)

  return (
    <Section title="Projects">
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {projects.map((proj) => (
            <motion.div
              key={proj.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded border border-gray-200 p-3"
            >
              <div className="mb-2 flex justify-between">
                <h3 className="text-[13px] font-semibold">Project</h3>
                <Button variant="ghost" size="sm" onClick={() => removeProject(proj.id)}>
                  Remove
                </Button>
              </div>
              <div className="grid gap-2">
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
                <AutoGrowTextarea
                  label="Description"
                  value={proj.description}
                  onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                  placeholder="Single page that kept sales, support and product on same story."
                  minRows={2}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button onClick={addProject} className="mt-2">
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add project
      </Button>
    </Section>
  )
}
