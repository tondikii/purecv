import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { EducationSection } from '../resume-form/education-section'
import { ExperienceSection } from '../resume-form/experience-section'
import { LanguagesSection } from '../resume-form/languages-section'
import { PersonalInfoSection } from '../resume-form/personal-info-section'
import { ProjectsSection } from '../resume-form/projects-section'
import { SkillsSection } from '../resume-form/skills-section'
import { SummarySection } from '../resume-form/summary-section'
import { hydrateResumeStore, useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'
import { ResponsivePaper } from '../../components/ui/responsive-paper'
import { AtsCleanPreview } from '../../templates/ats-clean/AtsCleanPreview'
import { MinimalPreview } from '../../templates/minimal/MinimalPreview'
import { ModernPreview } from '../../templates/modern/ModernPreview'
import { hasContent } from '../../templates/types'

import { BackupControls } from '../export/BackupControls'
import { ExportButton } from '../export/ExportButton'
import { TemplatePicker } from './TemplatePicker'

function PreviewPane() {
  const data = useResumeStore((s) => s.data)
  const templateId = useUiStore((s) => s.templateId)

  const hasAny = hasContent(data)
  if (!hasAny) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-10 text-center">
          <p className="text-sm text-neutral-500">Your preview will appear here as you type.</p>
          <p className="mt-1 text-xs text-neutral-400">
            Start with your name and most recent role.
          </p>
        </div>
        <p className="mt-3 text-center text-xs text-neutral-400">
          Preview updates as you type — no save button needed.
        </p>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <AnimatePresence mode="wait">
        <motion.div
          key={templateId}
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[794px]"
        >
          <ResponsivePaper className="shadow-md">
            {templateId === 'modern' ? (
              <ModernPreview data={data} />
            ) : templateId === 'minimal' ? (
              <MinimalPreview data={data} />
            ) : (
              <AtsCleanPreview data={data} />
            )}
          </ResponsivePaper>
        </motion.div>
      </AnimatePresence>
      <p className="text-center text-xs text-neutral-400">
        A4 preview · updates as you type — no save button needed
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
    <main className="mx-auto max-w-[1600px]">
      {/* Mobile tabs */}
      <div
        role="tablist"
        aria-label="Builder view"
        className="flex border-b border-gray-200 md:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={previewTab === 'form'}
          onClick={() => setPreviewTab('form')}
          className={`flex-1 cursor-pointer py-3 text-sm font-medium ${previewTab === 'form' ? 'border-b-2 border-neutral-900 text-neutral-900' : 'text-neutral-500'}`}
        >
          Form
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={previewTab === 'preview'}
          onClick={() => setPreviewTab('preview')}
          className={`flex-1 cursor-pointer py-3 text-sm font-medium ${previewTab === 'preview' ? 'border-b-2 border-neutral-900 text-neutral-900' : 'text-neutral-500'}`}
        >
          Preview
        </button>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Sidebar form — scrolls */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className={`${previewTab === 'preview' ? 'hidden md:block' : 'block'} w-full border-r border-gray-200 bg-neutral-100/60 p-4 md:w-[480px] md:overflow-y-auto md:p-6`}
          style={{ minHeight: 'calc(100vh - 3rem)' }}
        >
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-sm border border-neutral-200 bg-white p-4"
            >
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-900">
                Manage
              </h2>
              <div className="space-y-3">
                <div className="w-full">
                  <ExportButton />
                  <p className="mt-1.5 text-xs text-neutral-500">
                    A4 PDF with embedded fonts — downloads straight to your device.
                  </p>
                </div>
                <div className="border-t border-neutral-100 pt-3">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                    Backup &amp; data
                  </p>
                  <BackupControls />
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-sm border border-neutral-200 bg-white p-4"
            >
              <h2 className="mb-3 text-sm font-semibold">Template</h2>
              <TemplatePicker />
            </motion.div>
            <PersonalInfoSection />
            <SummarySection />
            <ExperienceSection />
            <EducationSection />
            <SkillsSection />
            <LanguagesSection />
            <ProjectsSection />
          </div>
        </motion.div>

        {/* Preview pane — sticky, always visible, paper scrolls inside */}
        <div
          className={`${previewTab === 'form' ? 'hidden md:block' : 'block'} flex-1 bg-neutral-100/60 md:sticky md:top-0 md:h-screen md:overflow-y-auto md:p-6`}
        >
          <PreviewPane />
        </div>
      </div>
    </main>
  )
}
