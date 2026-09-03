export const PDF_PAGE = {
  size: 'A4' as const,
  padding: 40, // ~14mm
  margin: 15,
}

export function getPdfFilename(name: string): string {
  const safe =
    name
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-zA-Z0-9-_]/g, '') || 'Resume'
  return `Prosume-${safe}.pdf`
}
