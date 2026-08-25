import { test, expect } from '@playwright/test'

import { seoConfig } from '../../src/lib/seo'

test('landing head tags from seoConfig', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle(seoConfig.title)

  const description = page.locator('meta[name="description"]')
  await expect(description).toHaveAttribute('content', seoConfig.description)

  const canonical = page.locator('link[rel="canonical"]')
  await expect(canonical).toHaveAttribute('href', seoConfig.canonical)

  const ogTitle = page.locator('meta[property="og:title"]')
  await expect(ogTitle).toHaveAttribute('content', seoConfig.og.title)

  const ogImage = page.locator('meta[property="og:image"]')
  await expect(ogImage).toHaveAttribute('content', seoConfig.og.image)

  const twitterCard = page.locator('meta[name="twitter:card"]')
  await expect(twitterCard).toHaveAttribute('content', seoConfig.twitter.card)

  // one h1 per landing
  const h1s = page.locator('h1')
  await expect(h1s).toHaveCount(1)
  await expect(h1s.first()).toHaveText(seoConfig.title)

  // heading hierarchy h2s exist
  const h2s = page.locator('h2')
  await expect(h2s.first()).toBeVisible()
})

test('view-source shows tags without JS', async ({ request }) => {
  const res = await request.get('/')
  expect(res.status()).toBe(200)
  const html = await res.text()
  expect(html).toContain(`<title>${seoConfig.title}</title>`)
  expect(html).toContain(`name="description"`)
  expect(html).toContain(`rel="canonical"`)
  expect(html).toContain(`property="og:title"`)
  expect(html).toContain(`application/ld+json`)
  expect(html).toContain(`"@type": "SoftwareApplication"`)
})

test('builder is noindex', async ({ page }) => {
  await page.goto('/builder')
  const robots = page.locator('meta[name="robots"]')
  await expect(robots).toHaveAttribute('content', 'noindex, nofollow')
})
