import { Font } from '@react-pdf/renderer'

const isNode = typeof process !== 'undefined' && !!process.versions?.node
const fontSrc = (p: string) => (isNode ? `${process.cwd()}/public${p}` : p)

// Register vendored Inter fonts — no remote fetch beyond static assets
// Use woff for Node (fontkit woff2 subsetting can fail), woff2 for browser is smaller but we use woff universally for PDF reliability
Font.register({
  family: 'Inter',
  fonts: [
    { src: fontSrc('/fonts/Inter-Regular.woff'), fontWeight: 400 },
    { src: fontSrc('/fonts/Inter-Medium.woff'), fontWeight: 500 },
    { src: fontSrc('/fonts/Inter-Bold.woff'), fontWeight: 700 },
  ],
})

Font.register({
  family: 'JetBrains Mono',
  src: fontSrc('/fonts/JetBrainsMono-Regular.woff'),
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
