import { describe, it, expect } from 'vitest'

import { seoConfig, faqItems } from '../seo'

describe('seoConfig', () => {
  it('title is 50-60 chars, brand-first, and covers resume builder + cv maker', () => {
    const t = seoConfig.title.toLowerCase()
    expect(seoConfig.title.length).toBeGreaterThanOrEqual(50)
    expect(seoConfig.title.length).toBeLessThanOrEqual(60)
    expect(seoConfig.title.startsWith('Prosume')).toBe(true)
    expect(t).toMatch(/resume builder/)
    expect(t).toMatch(/cv maker/)
    expect(t).toMatch(/offline/)
  })

  it('description is 140-160 chars and covers CV/resume maker keywords', () => {
    const d = seoConfig.description.toLowerCase()
    expect(seoConfig.description.length).toBeGreaterThanOrEqual(140)
    expect(seoConfig.description.length).toBeLessThanOrEqual(160)
    expect(d).toMatch(/cv/)
    expect(d).toMatch(/resume maker/)
    expect(d).toMatch(/cv builder/)
    expect(d).toMatch(/ats|offline|privacy|no account/)
  })

  it('canonical and og point to the deployed domain', () => {
    expect(seoConfig.canonical).toBe('https://prosume-ai.web.app/')
    expect(seoConfig.og.url).toBe('https://prosume-ai.web.app/')
    expect(seoConfig.og.image).toBe('https://prosume-ai.web.app/og-image.png')
    expect(seoConfig.twitter.image).toBe('https://prosume-ai.web.app/og-image.png')
  })

  it('robots correct', () => {
    expect(seoConfig.robots.landing).toBe('index, follow')
    expect(seoConfig.robots.builder).toBe('noindex, nofollow')
  })

  it('jsonLd graph contains free SoftwareApplication, WebSite and FAQPage', () => {
    const graph = seoConfig.jsonLd['@graph']
    const types = graph.map((n) => n['@type'])
    expect(types).toContain('SoftwareApplication')
    expect(types).toContain('WebSite')
    expect(types).toContain('FAQPage')

    const app = graph.find((n) => n['@type'] === 'SoftwareApplication') as
      { offers: { price: string }; featureList: string[] } | undefined
    expect(app?.offers.price).toBe('0')
    expect(app?.featureList).toEqual(
      expect.arrayContaining(['offline resume builder', 'CV maker', 'CV builder', 'resume maker']),
    )
  })

  it('FAQPage JSON-LD never drifts from the on-page faqItems', () => {
    const graph = seoConfig.jsonLd['@graph']
    const faq = graph.find((n) => n['@type'] === 'FAQPage') as
      { mainEntity: { name: string }[] } | undefined
    expect(faq?.mainEntity).toHaveLength(faqItems.length)
    expect(faq?.mainEntity.map((q) => q.name)).toEqual(faqItems.map((f) => f.q))
  })
})
