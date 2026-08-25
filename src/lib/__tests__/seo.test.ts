import { describe, it, expect } from 'vitest'

import { seoConfig } from '../seo'

describe('seoConfig', () => {
  it('title length 50-60 and contains primary keyword', () => {
    expect(seoConfig.title.length).toBeGreaterThanOrEqual(50)
    expect(seoConfig.title.length).toBeLessThanOrEqual(60)
    expect(seoConfig.title.toLowerCase()).toMatch(/resume builder/)
  })

  it('description length 140-160 and contains secondary keywords', () => {
    expect(seoConfig.description.length).toBeGreaterThanOrEqual(140)
    expect(seoConfig.description.length).toBeLessThanOrEqual(160)
    expect(seoConfig.description.toLowerCase()).toMatch(/ats|offline|privacy|no account/)
  })

  it('canonical and og are absolute URLs', () => {
    expect(seoConfig.canonical).toMatch(/^https:\/\//)
    expect(seoConfig.og.url).toMatch(/^https:\/\//)
    expect(seoConfig.og.image).toMatch(/^https:\/\//)
    expect(seoConfig.twitter.image).toMatch(/^https:\/\//)
  })

  it('robots correct', () => {
    expect(seoConfig.robots.landing).toBe('index, follow')
    expect(seoConfig.robots.builder).toBe('noindex, nofollow')
  })

  it('jsonLd is SoftwareApplication free', () => {
    expect(seoConfig.jsonLd['@type']).toBe('SoftwareApplication')
    expect(seoConfig.jsonLd.offers.price).toBe('0')
    expect(seoConfig.jsonLd.featureList).toContain('offline resume builder')
  })
})
