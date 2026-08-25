import { useState, useEffect } from 'react'
import { pdf } from '@react-pdf/renderer'

import { Button } from '../../components/ui/button'
import { getPdfFilename } from '../../lib/pdf'
import { useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'

export function ExportButton() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // ready after next tick (hydration is async, but button shouldn't be disabled long)
    const t = setTimeout(() => setIsReady(true), 300)
    return () => clearTimeout(t)
  }, [])

  const handleExport = async () => {
    setIsGenerating(true)
    try {
      const data = useResumeStore.getState().data
      const templateId = useUiStore.getState().templateId

      let PdfComponent: React.ComponentType<{ data: typeof data }>

      if (templateId === 'modern') {
        const mod = await import('../../templates/modern/ModernPdf')
        PdfComponent = mod.ModernPdf
      } else if (templateId === 'minimal') {
        const mod = await import('../../templates/minimal/MinimalPdf')
        PdfComponent = mod.MinimalPdf
      } else {
        const mod = await import('../../templates/ats-clean/AtsCleanPdf')
        PdfComponent = mod.AtsCleanPdf
      }

      const blob = await pdf(<PdfComponent data={data} />).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = getPdfFilename(data.personalInfo.name)
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      console.error('PDF export failed', err)
      alert('Export failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button onClick={handleExport} disabled={!isReady || isGenerating} aria-label="Export PDF">
      {isGenerating ? 'Generating…' : 'Export PDF'}
    </Button>
  )
}
