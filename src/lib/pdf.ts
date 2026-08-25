import { Font } from '@react-pdf/renderer'

const isNode = typeof process !== 'undefined' && !!process.versions?.node
const fontSrc = (p: string) => (isNode ? `${process.cwd()}/public${p}` : p)

// Register vendored Inter fonts — no remote fetch beyond static assets
// Use woff for PDF (fontkit woff2 subsetting can fail), woff2 is used for DOM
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

export {} // module side-effect only: registers fonts when loaded
