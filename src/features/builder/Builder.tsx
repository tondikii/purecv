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
import { AtsCleanPreview } from '../../templates/ats-clean/AtsCleanPreview'
import { MinimalPreview } from '../../templates/minimal/MinimalPreview'
import { ModernPreview } from '../../templates/modern/ModernPreview'
import { hasContent } from '../../templates/types'

import { ExportButton } from '../export/ExportButton'
import { FooterToggle } from './FooterToggle'
import { TemplatePicker } from './TemplatePicker'

function PreviewPane() {
  const data = useResumeStore((s) => s.data)
  const templateId = useUiStore((s) => s.templateId)

  const hasAny = hasContent(data)
  if (!hasAny) {
    return (
      <div>
        <div className="rounded border border-dashed border-gray-300 bg-white p-8 text-center">
          <p className="text-sm text-gray-500">Your preview will appear here as you type.</p>
          <p className="mt-1 text-xs text-gray-400">Start with your name and most recent role.</p>
        </div>
        <p className="mt-3 text-center text-xs text-gray-400">
          Preview updates as you type — no save button needed.
        </p>
      </div>
    )
  }

  const content =
    templateId === 'modern' ? (
      <ModernPreview data={data} />
    ) : templateId === 'minimal' ? (
      <MinimalPreview data={data} />
    ) : (
      <AtsCleanPreview data={data} />
    )
  return (
    <div>
      {content}
      <p className="mt-3 text-center text-xs text-gray-400">
        Preview updates as you type — no save button needed.
      </p>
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
    hydrateResumeStore().then(() => {
      const data = useResumeStore.getState().data
      useUiStore.getState().setTemplateId(data.meta.templateId)
    })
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
            <div className="rounded border border-gray-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold">Export</h2>
              <ExportButton />
              <p className="mt-2 text-xs text-gray-500">Downloads as PDF, no server.</p>
              <div className="mt-3 border-t border-gray-200 pt-3">
                <FooterToggle />
              </div>
            </div>
            <div className="rounded border border-gray-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold">Template</h2>
              <TemplatePicker />
            </div>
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
