import React, { useEffect, useState } from 'react'
import { pdf, type DocumentProps } from '@react-pdf/renderer'
import type { ResumeData } from '../../types/resume'

import '../../lib/pdf'

type PdfPreviewProps = {
  data: ResumeData
  onPageCountChange?: (n: number) => void
}

// Lazy load templates to avoid bundling all PDFs upfront
async function getComponent(templateId: ResumeData['meta']['templateId']) {
  if (templateId === 'modern') {
    const m = await import('../../templates/modern/ModernPdf')
    return m.ModernPdf
  }
  if (templateId === 'minimal') {
    const m = await import('../../templates/minimal/MinimalPdf')
    return m.MinimalPdf
  }
  const m = await import('../../templates/ats-clean/AtsCleanPdf')
  return m.AtsCleanPdf
}

export function PdfPreview({ data, onPageCountChange }: PdfPreviewProps) {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | null = null

    const generate = async () => {
      setLoading(true)
      try {
        const Comp = await getComponent(data.meta.templateId)
        const el = React.createElement(Comp as React.ComponentType<{ data: ResumeData }>, { data })
        const blob = await pdf(el as React.ReactElement<DocumentProps>).toBlob()
        if (cancelled) return
        // Count pages by parsing PDF buffer for /Type /Page
        try {
          const text = await blob.text()
          const pages = (text.match(/\/Type\s*\/Page[^s]/g) ?? []).length
          onPageCountChange?.(pages || 1)
        } catch {
          onPageCountChange?.(1)
        }
        objectUrl = URL.createObjectURL(blob)
        if (!cancelled) setUrl(objectUrl)
      } catch (e) {
        console.error('PDF preview failed', e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    const t = setTimeout(generate, 300)

    return () => {
      cancelled = true
      clearTimeout(t)
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [data, onPageCountChange])

  // Cleanup url on unmount or change
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])

  if (loading && !url) {
    return (
      <div className="flex h-[297mm] w-[210mm] items-center justify-center bg-white text-sm text-neutral-500">
        Generating preview…
      </div>
    )
  }

  if (!url) return null

  return (
    <div className="w-[210mm] overflow-hidden rounded-sm bg-white shadow-[0_14px_44px_-18px_rgba(0,0,0,0.4)] ring-1 ring-neutral-200">
      {/* Use iframe to render PDF blob 100% accurately — same bytes as download */}
      <iframe
        src={`${url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
        title="PDF preview"
        className="h-[297mm] w-[210mm] border-0"
        loading="lazy"
      />
    </div>
  )
}
