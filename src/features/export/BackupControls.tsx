import { useRef } from 'react'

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
    const { clearResume } = await import('../../lib/db')
    await clearResume()
    useResumeStore.getState().reset()
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="sm" onClick={handleLoadSample}>
        Load sample
      </Button>
      <Button variant="secondary" size="sm" onClick={handleExport}>
        Export JSON
      </Button>
      <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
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
      <Button
        variant="ghost"
        size="sm"
        onClick={handleClear}
        className="text-red-700 hover:bg-red-50"
      >
        Clear
      </Button>
    </div>
  )
}
