import { describe, it, expect } from 'vitest'

import {
  COMPANIES,
  DEGREES,
  INSTITUTIONS,
  JOB_TITLES,
  LANGUAGES,
  LOCATIONS,
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
} from '../options'

const LISTS: Record<string, string[]> = {
  JOB_TITLES,
  LANGUAGES,
  PROFICIENCY_LEVELS,
  LOCATIONS,
  COMPANIES,
  DEGREES,
  INSTITUTIONS,
  SKILL_CATEGORIES,
}

describe('hard-coded master data option sets', () => {
  it.each(Object.entries(LISTS))('%s is non-empty and has no duplicates', (_name, list) => {
    expect(list.length).toBeGreaterThan(0)
    expect(new Set(list).size).toBe(list.length)
  })

  it('contains expected curated entries', () => {
    expect(JOB_TITLES).toContain('Software Engineer')
    expect(JOB_TITLES).toContain('Site Reliability Engineer')
    expect(JOB_TITLES).toContain('Growth Marketer')

    expect(LANGUAGES).toContain('English')
    expect(LANGUAGES).toContain('Indonesian')
    expect(LANGUAGES).toContain('Telugu')

    expect(PROFICIENCY_LEVELS).toContain('Native')
    expect(PROFICIENCY_LEVELS).toContain('Basic')

    expect(LOCATIONS).toContain('Remote')
    expect(LOCATIONS).toContain('Toronto, Canada')
    expect(LOCATIONS).toContain('Jakarta, Indonesia')

    expect(COMPANIES).toContain('Google')
    expect(COMPANIES).toContain('Shopify')
    expect(COMPANIES).toContain('Freelance')

    expect(DEGREES).toContain('BSc')
    expect(DEGREES).toContain('MBA')
    expect(DEGREES).toContain('PhD')

    expect(INSTITUTIONS).toContain('University of Toronto')
    expect(INSTITUTIONS).toContain('Harvard University')

    expect(SKILL_CATEGORIES).toContain('Frameworks')
    expect(SKILL_CATEGORIES).toContain('Cloud')
  })

  it('stays globally relevant (neutral-global, not Indonesia-only)', () => {
    // The master data is a convenience list, so it must cover more than one
    // geography — matching the product's global, English-default audience.
    expect(LOCATIONS.length).toBeGreaterThan(20)
    expect(LANGUAGES.length).toBeGreaterThan(40)
  })
})
