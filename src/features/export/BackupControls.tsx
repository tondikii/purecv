import { useRef } from 'react'
import { Trash2 } from 'lucide-react'

import { Button } from '../../components/ui/button'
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
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Import failed')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleLoadSample = async () => {
    await loadDemoResume()
    await hydrateResumeStore()
  }

  const handleClear = async () => {
    const confirmed = window.confirm(
      'Clear everything on this page? Your resume will be emptied — this can’t be undone.',
    )
    if (!confirmed) return
    const { clearResume } = await import('../../lib/db')
    await clearResume()
    useResumeStore.getState().reset()
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="secondary" size="sm" className="w-full" onClick={handleLoadSample}>
        Load sample
      </Button>
      <Button variant="secondary" size="sm" className="w-full" onClick={handleExport}>
        Export JSON
      </Button>
      <Button
        variant="secondary"
        size="sm"
        className="w-full"
        onClick={() => fileRef.current?.click()}
      >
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
      <Button variant="dangerOutline" size="sm" className="w-full" onClick={handleClear}>
        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
        Clear
      </Button>
    </div>
  )
}
