import { test, expect } from '@playwright/test'

test('landing has index,follow and builder has noindex', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL('/')
  const robotsLanding = page.locator('meta[name="robots"]')
  await expect(robotsLanding).toHaveAttribute('content', 'index, follow')

  await page.goto('/builder')
  await expect(page).toHaveURL('/builder')
  const robotsBuilder = page.locator('meta[name="robots"]')
  await expect(robotsBuilder).toHaveAttribute('content', 'noindex, nofollow')
})

test('direct navigation to /builder returns 200 via SPA fallback', async ({ page }) => {
  const resp = await page.goto('/builder')
  expect(resp?.status()).toBe(200)
  await expect(page.getByText('Personal Info')).toBeVisible()
})
