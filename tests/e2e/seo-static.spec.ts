import { test, expect } from '@playwright/test'

test('robots.txt and sitemap.xml return 200 with correct content', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  const robotsText = await robots.text()
  expect(robotsText).toContain('Allow: /')
  expect(robotsText).toContain('Disallow: /builder')
  expect(robotsText).toContain('Sitemap: https://prosume-ai.web.app/sitemap.xml')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  const sitemapText = await sitemap.text()
  expect(sitemapText).toContain('<loc>https://prosume-ai.web.app/</loc>')
  // only one url for SPA
  const locMatches = sitemapText.match(/<loc>/g) || []
  expect(locMatches.length).toBe(1)
})

test('og-image 1200x630 is reachable', async ({ request }) => {
  const res = await request.get('/og-image.png')
  expect(res.status()).toBe(200)
  const headers = res.headers()
  expect(headers['content-type']).toMatch(/image\/png/)
})
