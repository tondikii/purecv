import { Font } from '@react-pdf/renderer'

// Register vendored Inter fonts — no remote fetch beyond static assets
Font.register({
  family: 'Inter',
  src: '/fonts/Inter-Regular.woff2',
})
Font.register({
  family: 'Inter',
  fonts: [
    { src: '/fonts/Inter-Regular.woff2', fontWeight: 400 },
    { src: '/fonts/Inter-Medium.woff2', fontWeight: 500 },
    { src: '/fonts/Inter-Bold.woff2', fontWeight: 700 },
  ],
})

Font.register({
  family: 'JetBrains Mono',
  src: '/fonts/JetBrainsMono-Regular.woff2',
})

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
  return `PureCV-${safe}.pdf`
}
