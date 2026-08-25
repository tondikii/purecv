import { useEffect } from 'react'

import { EducationSection } from '../resume-form/education-section'
import { ExperienceSection } from '../resume-form/experience-section'
import { LanguagesSection } from '../resume-form/languages-section'
import { PersonalInfoSection } from '../resume-form/personal-info-section'
import { ProjectsSection } from '../resume-form/projects-section'
import { SkillsSection } from '../resume-form/skills-section'
import { SummarySection } from '../resume-form/summary-section'
import { hydrateResumeStore, useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'

function PreviewPane() {
  const data = useResumeStore((s) => s.data)
  return (
    <div className="rounded border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-bold">{data.personalInfo.name || 'Your name'}</h2>
      <p className="text-sm text-gray-600">{data.personalInfo.title || 'Title'}</p>
      <p className="mt-2 text-sm">{data.summary || 'Summary will appear here.'}</p>
      {data.experience.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold">Experience</h3>
          {data.experience.map((e) => (
            <div key={e.id} className="mt-2">
              <p className="text-sm font-medium">
                {e.role || 'Role'} — {e.company || 'Company'}
              </p>
              <p className="text-xs text-gray-500">
                {e.startDate} – {e.endDate}
              </p>
              <ul className="ml-4 list-disc text-sm">
                {e.bullets.map((b, i) => (
                  <li key={i}>{b || 'Achievement'}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {data.education.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold">Education</h3>
          {data.education.map((e) => (
            <p key={e.id} className="text-sm">
              {e.degree} — {e.institution}
            </p>
          ))}
        </div>
      )}
      <div className="mt-4 text-xs text-gray-400">
        Preview updates as you type — no save button needed.
      </div>
    </div>
  )
}

export function Builder() {
  const previewTab = useUiStore((s) => s.previewTab)
  const setPreviewTab = useUiStore((s) => s.setPreviewTab)

  useEffect(() => {
    document.title = 'PureCV Builder'
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.content = 'noindex, nofollow'
    hydrateResumeStore()
  }, [])

  return (
    <main className="mx-auto max-w-6xl">
      {/* Mobile tabs */}
      <div className="flex border-b border-gray-200 md:hidden">
        <button
          type="button"
          onClick={() => setPreviewTab('form')}
          aria-selected={previewTab === 'form'}
          className={`flex-1 py-3 text-sm font-medium ${previewTab === 'form' ? 'border-b-2 border-gray-900 text-gray-900' : 'text-gray-500'}`}
        >
          Form
        </button>
        <button
          type="button"
          onClick={() => setPreviewTab('preview')}
          aria-selected={previewTab === 'preview'}
          className={`flex-1 py-3 text-sm font-medium ${previewTab === 'preview' ? 'border-b-2 border-gray-900 text-gray-900' : 'text-gray-500'}`}
        >
          Preview
        </button>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Sidebar form */}
        <div
          className={`${previewTab === 'preview' ? 'hidden md:block' : 'block'} w-full border-r border-gray-200 bg-gray-50 p-4 md:w-[480px] md:overflow-y-auto md:p-6`}
          style={{ minHeight: 'calc(100vh - 3rem)' }}
        >
          <div className="space-y-4">
            <PersonalInfoSection />
            <SummarySection />
            <ExperienceSection />
            <EducationSection />
            <SkillsSection />
            <LanguagesSection />
            <ProjectsSection />
          </div>
        </div>

        {/* Preview pane */}
        <div
          className={`${previewTab === 'form' ? 'hidden md:block' : 'block'} flex-1 bg-gray-100 p-4 md:p-8`}
        >
          <PreviewPane />
        </div>
      </div>
    </main>
  )
}
