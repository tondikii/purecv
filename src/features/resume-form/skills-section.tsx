import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { TagInput } from '../../components/ui/tag-input'
import { useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'
import type { ResumeData } from '../../types/resume'

type Skill = ResumeData['skills'][number]

function SkillGroup({ category, skills }: { category: string; skills: Skill[] }) {
  const [catDraft, setCatDraft] = useState(category)
  const addSkill = useResumeStore((s) => s.addSkill)
  const updateSkill = useResumeStore((s) => s.updateSkill)
  const removeSkill = useResumeStore((s) => s.removeSkill)
  const renameCategory = useResumeStore((s) => s.renameSkillCategory)
  const templateId = useUiStore((s) => s.templateId)
  const showLevel = templateId === 'modern'

  useEffect(() => {
    setCatDraft(category)
  }, [category])

  const commitCategory = () => {
    const next = catDraft.trim()
    if (next !== category) renameCategory(category, next)
    setCatDraft(next)
  }

  const applyNames = (names: string[]) => {
    const existing = new Set(skills.map((s) => s.name))
    const next = new Set(names)
    // remove dropped named skills (empty-name skills stay as stable group anchors)
    skills.filter((s) => s.name && !next.has(s.name)).forEach((s) => removeSkill(s.id))
    // add new skills
    names.filter((n) => !existing.has(n)).forEach((n) => addSkill(n, category))
  }

  return (
    <div className="rounded-sm border border-neutral-200 p-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Input
          label="Category"
          value={catDraft}
          onChange={(e) => setCatDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              ;(e.target as HTMLInputElement).blur()
            }
          }}
          onBlur={commitCategory}
          placeholder="e.g. Frameworks"
          className="max-w-[220px]"
        />
        <span className="mt-1 shrink-0 text-[11px] text-neutral-400">
          {skills.length} {skills.length === 1 ? 'skill' : 'skills'}
        </span>
      </div>

      <TagInput
        label="Skills"
        tags={skills.map((s) => s.name).filter(Boolean)}
        onChange={applyNames}
        placeholder="Spring Boot, React — press Enter or comma"
      />

      {showLevel && skills.length > 0 && (
        <div className="mt-2 rounded-sm bg-neutral-50 p-1.5">
          <p className="mb-1 text-[11px] font-medium text-neutral-500">
            Levels (used by Modern template)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((sk) => (
              <span
                key={sk.id}
                className="inline-flex items-center gap-1 rounded-sm border border-neutral-200 bg-white px-1.5 py-0.5 text-xs text-neutral-700"
              >
                {sk.name || '(untitled)'}
                <select
                  aria-label={`Level for ${sk.name || 'skill'}`}
                  value={sk.level}
                  onChange={(e) => updateSkill(sk.id, { level: Number(e.target.value) })}
                  className="cursor-pointer rounded-sm border-0 bg-transparent font-medium text-neutral-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-900"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}/5
                    </option>
                  ))}
                </select>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function SkillsSection() {
  const skills = useResumeStore((s) => s.data.skills)
  const addSkill = useResumeStore((s) => s.addSkill)

  const groups = new Map<string, Skill[]>()
  skills.forEach((sk) => {
    const key = sk.category || 'General'
    const list = groups.get(key) ?? []
    list.push(sk)
    groups.set(key, list)
  })

  return (
    <Section title="Skills">
      {groups.size === 0 && (
        <p className="mb-2 text-xs text-neutral-500">Add skills by category.</p>
      )}
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {[...groups.entries()].map(([category, list]) => (
            <motion.div
              key={list[0].id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <SkillGroup category={category} skills={list} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button
        onClick={() => {
          addSkill('', 'General')
        }}
        className="mt-2"
      >
        <Plus className="mr-1 h-3.5 w-3.5" />
        Add category
      </Button>
    </Section>
  )
}
