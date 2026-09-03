import { pdf } from '@react-pdf/renderer'
import { describe, it, expect } from 'vitest'

import { demoResume } from '../../data/demoResume'
import { AtsCleanPdf } from '../ats-clean/AtsCleanPdf'
import { MinimalPdf } from '../minimal/MinimalPdf'
import { ModernPdf } from '../modern/ModernPdf'

/**
 * Physical page count of the rendered PDF. react-pdf paginates a single
 * <Page> into additional physical pages when content overflows, so counting
 * "/Type /Page" objects reflects what the user sees in a PDF viewer.
 */
function countPages(buf: string): number {
  return (buf.match(/\/Type\s*\/Page[^s]/g) ?? []).length
}

/**
 * Parity guard: the A4 DOM preview and the exported PDF must paginate the
 * same. The demo resume is tuned to fit one A4 page in every template —
 * if a template's vertical rhythm drifts and the PDF spills to a second
 * page while the preview still shows one, this test fails.
 */
describe('PDF/preview pagination parity', () => {
  it.each([
    ['ats-clean', AtsCleanPdf],
    ['minimal', MinimalPdf],
    ['modern', ModernPdf],
  ])('%s renders the demo resume on a single A4 page', async (_name, Template) => {
    const str = await pdf(<Template data={demoResume} />).toString()
    expect(countPages(str)).toBe(1)
  })
})
