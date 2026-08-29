import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'
import { ProjectEntryAi } from './project-entry-ai'

export function ProjectsSection() {
  const projects = useResumeStore((s) => s.data.projects)
  const addProject = useResumeStore((s) => s.addProject)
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
                <h3 className="text-[13px] font-semibold">{proj.name || 'Project'}</h3>
                <Button variant="ghost" size="sm" onClick={() => removeProject(proj.id)}>
                  Remove
                </Button>
              </div>
              <ProjectEntryAi projectId={proj.id} />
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
