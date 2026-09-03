import { test, expect } from '@playwright/test'

// WebKit (Safari) throws "internal error" on reload while offline in Playwright —
// service worker offline is covered on Chromium + Firefox.
test.skip(
  ({ browserName }) => browserName === 'webkit',
  'WebKit offline reload unsupported in Playwright',
)

test.describe('offline', () => {
  test('builder works offline after first load', async ({ page, context }) => {
    await page.goto('/builder')
    await expect(page.getByText('Personal Info')).toBeVisible()

    // Fill a field and wait for autosave
    const nameInput = page.getByLabel('Full name')
    await nameInput.fill('Offline Test')
    await page.waitForTimeout(500)

    // Wait for service worker to be ready
    await page.waitForTimeout(1500)

    // Go offline
    await context.setOffline(true)

    // Reload while offline — should still load from cache + IndexedDB
    await page.reload()
    await expect(page.getByText('Personal Info')).toBeVisible()
    await expect(page.getByLabel('Full name')).toHaveValue('Offline Test')

    // Switch template should still work offline
    await page.getByRole('radio', { name: /Minimal/ }).click()
    await expect(page.getByRole('radio', { name: /Minimal/ })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await page.getByRole('radio', { name: /Modern/ }).click()
    await expect(page.getByRole('radio', { name: /Modern/ })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    // Export button should still be visible and enabled (no network)
    const exportBtn = page.getByRole('button', { name: 'Download PDF' })
    await expect(exportBtn).toBeVisible()
    await expect(exportBtn).toBeEnabled()

    // Go back online for cleanup
    await context.setOffline(false)
  })

  test('landing loads offline after first visit', async ({ page, context }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /Prosume/ })).toBeVisible()
    await page.waitForTimeout(1000)
    await context.setOffline(true)
    await page.reload()
    await expect(page.getByRole('heading', { name: /Prosume/ })).toBeVisible()
    await context.setOffline(false)
  })
})
