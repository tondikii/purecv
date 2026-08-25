import { useState } from 'react'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Section } from '../../components/ui/section'
import { useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'
import type { ResumeData } from '../../types/resume'

type Skill = ResumeData['skills'][number]

function SkillGroup({ category, skills }: { category: string; skills: Skill[] }) {
  const [draft, setDraft] = useState('')
  const addSkill = useResumeStore((s) => s.addSkill)
  const updateSkill = useResumeStore((s) => s.updateSkill)
  const removeSkill = useResumeStore((s) => s.removeSkill)
  const renameCategory = useResumeStore((s) => s.renameSkillCategory)
  const templateId = useUiStore((s) => s.templateId)
  const showLevel = templateId === 'modern'

  const commitDraft = () => {
    const parts = draft
      .split(/[,;\n]+/)
      .map((p) => p.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    parts.forEach((p) => addSkill(p, category))
    setDraft('')
  }

  return (
    <div className="rounded border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-2">
        <Input
          label="Category"
          value={category}
          onChange={(e) => renameCategory(category, e.target.value)}
          placeholder="Frameworks"
          className="max-w-[200px]"
        />
        <span className="mt-1 text-xs text-gray-500">({skills.length})</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {skills.map((sk) =>
          !sk.name ? null : (
            <span
              key={sk.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-900"
            >
              {sk.name}
              {showLevel && (
                <select
                  aria-label={`Level for ${sk.name || 'skill'}`}
                  value={sk.level}
                  onChange={(e) => updateSkill(sk.id, { level: Number(e.target.value) })}
                  className="rounded border-0 bg-transparent text-[10px] text-teal-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-600"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => removeSkill(sk.id)}
                aria-label={`Remove ${sk.name || 'skill'}`}
                className="flex h-4 w-4 items-center justify-center rounded-full text-teal-900/50 hover:bg-teal-100 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-600"
              >
                ×
              </button>
            </span>
          ),
        )}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <Input
          label="Add skills"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commitDraft()
            }
          }}
          onBlur={commitDraft}
          placeholder="Spring Boot, React, Node.js — press Enter or comma"
          className="flex-1"
        />
        <Button variant="secondary" size="sm" className="mt-1" onClick={commitDraft}>
          Add
        </Button>
      </div>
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
        <p className="mb-3 text-sm text-gray-500">
          Group your skills like <span className="font-medium">Frameworks</span> or{' '}
          <span className="font-medium">Databases</span> — type a few and press Enter.
        </p>
      )}
      <div className="space-y-3">
        {[...groups.entries()].map(([category, list]) => (
          <SkillGroup key={list[0].id} category={category} skills={list} />
        ))}
      </div>
      <Button
        onClick={() => {
          addSkill('', 'General')
        }}
        className="mt-3"
      >
        Add category
      </Button>
    </Section>
  )
}
