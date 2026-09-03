import { useRef } from 'react'
import { ChevronDown, Download, FileText, Settings2, Trash2, Upload } from 'lucide-react'

import { Dropdown } from '../../components/ui/dropdown'
import { confirmDialog } from '../../components/ui/confirm-dialog'
import { toast } from '../../components/ui/toast'
import { createBackupBlob, getBackupFilename, importBackupFromFile } from '../../lib/backup'
import { loadDemoResume } from '../../data/demoResume'
import { hydrateResumeStore, useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'
import { ExportButton } from '../export/ExportButton'
import { TemplatePickerSegmented } from './template-picker-segmented'

/**
 * The builder's navbar holds all controls in one place.
 *
 * - Desktop: inline segmented template · Tools menu · primary PDF.
 * - Mobile: template + backup/data collapse behind the Tools menu, and the
 *   primary Download PDF button stays visible in the 56px bar.
 */
export function BuilderToolbar() {
  const fileRef = useRef<HTMLInputElement>(null)

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const imported = await importBackupFromFile(file)
      await hydrateResumeStore()
      useUiStore.getState().setTemplateId(imported.meta.templateId)
      toast('success', 'Resume imported.')
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Import failed')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        onChange={handleImport}
        aria-label="Import JSON file"
      />
      {/* Desktop toolbar */}
      <div className="hidden items-center gap-2 md:flex">
        <TemplatePickerSegmented />
        <ToolsMenu fileRef={fileRef} />
        <ExportButton compact />
      </div>

      {/* Mobile toolbar */}
      <div className="flex items-center gap-2 md:hidden">
        <ToolsMenu mobile fileRef={fileRef} />
        <ExportButton compact />
      </div>
    </>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
      {children}
    </p>
  )
}

function ToolsMenu({
  mobile = false,
  fileRef,
}: {
  mobile?: boolean
  fileRef: React.RefObject<HTMLInputElement | null>
}) {
  const handleExport = () => {
    const data = useResumeStore.getState().data
    const blob = createBackupBlob(data)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = getBackupFilename()
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleLoadSample = async () => {
    const data = await loadDemoResume()
    await hydrateResumeStore()
    useUiStore.getState().setTemplateId(data.meta.templateId)
    toast('success', 'Sample resume loaded.')
  }

  const handleClear = async () => {
    const confirmed = await confirmDialog({
      title: 'Clear your resume?',
      message: "Everything on this page will be emptied — this can't be undone.",
      confirmLabel: 'Clear',
      cancelLabel: 'Cancel',
      destructive: true,
    })
    if (!confirmed) return
    const { clearResume } = await import('../../lib/db')
    await clearResume()
    useResumeStore.getState().reset()
    toast('info', 'Resume cleared.')
  }

  const items: Array<{
    icon: typeof FileText
    label: string
    onClick: () => void
    danger?: boolean
  }> = [
    { icon: FileText, label: 'Load sample', onClick: handleLoadSample },
    { icon: Download, label: 'Export JSON', onClick: handleExport },
    { icon: Upload, label: 'Import JSON', onClick: () => fileRef.current?.click() },
    { icon: Trash2, label: 'Clear resume', onClick: handleClear, danger: true },
  ]
  return (
    <Dropdown
      label="Menu"
      triggerClassName={mobile ? '!px-2.5' : ''}
      panelClassName={mobile ? 'w-[min(20rem,calc(100vw-2rem))]' : 'w-64'}
      trigger={(open) =>
        mobile ? (
          <Settings2
            className={`h-4 w-4 transition-transform duration-200 ${open ? 'scale-110' : ''}`}
          />
        ) : (
          <>
            <Settings2 className="h-4 w-4" aria-hidden />
            <span className="text-[13px] font-medium">Tools</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden
            />
          </>
        )
      }
    >
      {mobile && (
        <div className="mb-1">
          <SectionLabel>Template</SectionLabel>
          <div className="px-1 pb-1">
            <TemplatePickerSegmented />
          </div>
          <div className="mx-2 my-1.5 h-px bg-neutral-100" aria-hidden />
        </div>
      )}

      <div className="flex flex-col">
        {items.map(({ icon: Icon, label, onClick, danger }) => (
          <button
            key={label}
            type="button"
            role="menuitem"
            onClick={onClick}
            className={`group flex items-center gap-3 rounded-lg px-2 py-2 text-left text-[13px] transition-colors ${
              danger
                ? 'text-red-700 hover:bg-red-50'
                : 'text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900'
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors ${
                danger
                  ? 'bg-red-50 text-red-600 group-hover:bg-red-100'
                  : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200/70 group-hover:text-neutral-700'
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
            {label}
          </button>
        ))}
      </div>
    </Dropdown>
  )
}
