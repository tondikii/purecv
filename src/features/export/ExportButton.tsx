import { useState, useEffect } from 'react'
import { Download } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { toast } from '../../components/ui/toast'
import { getPdfFilename } from '../../lib/pdf-shared'
import { useResumeStore } from '../../stores/resumeStore'
import { useUiStore } from '../../stores/uiStore'

export function ExportButton({ compact = false }: { compact?: boolean }) {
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

      // Lazy-load the PDF runtime so the landing/main chunk stays small
      const pdfMod = await import('@react-pdf/renderer')
      await import('../../lib/pdf') // side-effect: registers fonts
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

      const blob = await pdfMod.pdf(<PdfComponent data={data} />).toBlob()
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
      toast('error', 'Export failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button
      variant="primary"
      size={compact ? 'md' : 'lg'}
      onClick={handleExport}
      disabled={!isReady || isGenerating}
      aria-label="Download PDF"
      className={compact ? '!px-2.5' : 'w-full'}
      title="Download PDF"
    >
      <Download className="mr-2 h-4.5 w-4.5" />
      {compact ? (isGenerating ? '…' : 'PDF') : isGenerating ? 'Generating…' : 'Download PDF'}
    </Button>
  )
}
