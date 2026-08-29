import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FileText, PenLine } from 'lucide-react'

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
  const reduce = useReducedMotion()

  const hasAny = hasContent(data)
  if (!hasAny) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="flex flex-col items-center rounded-xl border border-dashed border-neutral-300 bg-white px-8 py-16 text-center">
          <motion.span
            animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-400"
          >
            <FileText className="h-5 w-5" aria-hidden />
          </motion.span>
          <p className="mt-4 text-sm font-medium text-neutral-600">
            Your preview will appear here.
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Preview updates as you type — no save button needed.
          </p>
        </div>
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
          className="mx-auto w-fit max-w-full rounded-xl border border-neutral-200 bg-white shadow-xl overflow-hidden"
        >
          <ResponsivePaper className="shadow-md" fitHeight={false}>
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
    <main className="mx-auto max-w-[1920px]">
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
          className={`relative flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${previewTab === 'form' ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
        >
          <PenLine className="h-4 w-4" aria-hidden />
          Form
          {previewTab === 'form' && (
            <motion.span
              layoutId="builder-tab-underline"
              className="absolute inset-x-0 -bottom-px h-0.5 bg-neutral-900"
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={previewTab === 'preview'}
          onClick={() => setPreviewTab('preview')}
          className={`relative flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${previewTab === 'preview' ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
        >
          <FileText className="h-4 w-4" aria-hidden />
          Preview
          {previewTab === 'preview' && (
            <motion.span
              layoutId="builder-tab-underline"
              className="absolute inset-x-0 -bottom-px h-0.5 bg-neutral-900"
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </button>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Sidebar form — scrolls */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className={`${previewTab === 'preview' ? 'hidden md:block' : 'block'} w-full border-r border-gray-200 bg-neutral-100/60 p-3 md:w-[440px] md:overflow-y-auto md:p-4 xl:w-[500px] xl:p-5 3xl:w-[540px]`}
          style={{ minHeight: 'calc(100vh - 3rem)' }}
        >
          <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-sm border border-neutral-200 bg-white p-3"
            >
              <div className="space-y-2.5">
                <div className="w-full">
                  <ExportButton />
                </div>
                <div className="border-t border-neutral-100 pt-2">
                  <p className="mb-1.5 text-[11px] font-medium tracking-wide text-neutral-500">
                    Backup &amp; data
                  </p>
                  <BackupControls />
                </div>
                {/* Made with PureCV footer watermark — temporarily disabled.
                    Re-enable when the opt-in footer credit ships. */}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-sm border border-neutral-200 bg-white p-3"
            >
              <h2 className="mb-2 text-xs font-semibold uppercase">Template</h2>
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
          className={`${previewTab === 'form' ? 'hidden md:block' : 'block'} flex-1 bg-neutral-100/60 md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] md:overflow-y-auto md:p-4 xl:p-6`}
        >
          <PreviewPane />
        </div>
      </div>
    </main>
  )
}
