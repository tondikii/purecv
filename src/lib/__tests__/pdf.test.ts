import { describe, it, expect } from 'vitest'

import { getPdfFilename, PDF_PAGE } from '../pdf-shared'

describe('pdf helpers', () => {
  it('PDF_PAGE is A4', () => {
    expect(PDF_PAGE.size).toBe('A4')
    expect(PDF_PAGE.padding).toBeGreaterThan(30)
  })
  it('getPdfFilename sanitizes', () => {
    expect(getPdfFilename('Alex Morgan')).toBe('Prosume-Alex-Morgan.pdf')
    expect(getPdfFilename('')).toBe('Prosume-Resume.pdf')
    expect(getPdfFilename('  ')).toBe('Prosume-Resume.pdf')
  })
})
