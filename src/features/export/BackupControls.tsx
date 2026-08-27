import { useRef } from 'react'
import { Download, FileText, Trash2, Upload } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { confirmDialog } from '../../components/ui/confirm-dialog'
import { toast } from '../../components/ui/toast'
import { createBackupBlob, getBackupFilename, importBackupFromFile } from '../../lib/backup'
import { loadDemoResume } from '../../data/demoResume'
import { hydrateResumeStore, useResumeStore } from '../../stores/resumeStore'

export function BackupControls() {
  const fileRef = useRef<HTMLInputElement>(null)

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

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await importBackupFromFile(file)
      await hydrateResumeStore()
      toast('success', 'Resume imported.')
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Import failed')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleLoadSample = async () => {
    await loadDemoResume()
    await hydrateResumeStore()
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

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="secondary" size="md" className="w-full" onClick={handleLoadSample}>
        <FileText className="mr-1.5 h-4 w-4" />
        Load sample
      </Button>
      <Button variant="secondary" size="md" className="w-full" onClick={handleExport}>
        <Download className="mr-1.5 h-4 w-4" />
        Export JSON
      </Button>
      <Button
        variant="secondary"
        size="md"
        className="w-full"
        onClick={() => fileRef.current?.click()}
      >
        <Upload className="mr-1.5 h-4 w-4" />
        Import JSON
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImport}
        aria-label="Import JSON file"
      />
      <Button variant="dangerOutline" size="md" className="w-full" onClick={handleClear}>
        <Trash2 className="mr-1.5 h-4 w-4" />
        Clear
      </Button>
    </div>
  )
}
