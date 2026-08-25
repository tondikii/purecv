import { describe, it, expect } from 'vitest'

import { safeParseResumeData } from '../../lib/schema'
import { demoResume } from '../demoResume'

describe('demoResume', () => {
  it('passes schema', () => {
    const result = safeParseResumeData(demoResume)
    expect(result.success).toBe(true)
  })

  it('is neutral-global and not placeholder', () => {
    expect(demoResume.personalInfo.name).toBeTruthy()
    expect(demoResume.personalInfo.location).toBeTruthy()
    // should not be Lina/Bandung
    expect(demoResume.personalInfo.location).not.toMatch(/Bandung/i)
    expect(demoResume.experience.length).toBeGreaterThan(0)
    // bullets contain numbers/metrics
    const allBullets = demoResume.experience.flatMap((e) => e.bullets).join(' ')
    expect(allBullets).toMatch(/\d+%|\d+ teams|\d+ days/)
    // no generic filler
    expect(demoResume.summary).not.toMatch(/Experienced professional seeking/i)
  })
})
