import { test, expect } from '@playwright/test'

test('builder mobile tab switch shows preview', async ({ page }) => {
  await page.goto('/builder')
  await expect(page.getByText('Personal Info')).toBeVisible()
  // mobile viewport
  await page.setViewportSize({ width: 375, height: 800 })
  // preview tab button visible in mobile
  const previewTab = page.getByRole('button', { name: 'Preview' })
  await expect(previewTab).toBeVisible()
  await previewTab.click()
  await expect(page.getByText('Preview updates as you type')).toBeVisible()
  // form should be hidden after switching to preview on mobile
  await expect(page.getByText('Personal Info')).toBeHidden()

  // switch back to form
  await page.getByRole('button', { name: 'Form' }).click()
  await expect(page.getByText('Personal Info')).toBeVisible()
})

test('builder desktop shows both form and preview', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/builder')
  await expect(page.getByText('Personal Info')).toBeVisible()
  await expect(page.getByText('Preview updates as you type')).toBeVisible()
})

test('template picker switches preview', async ({ page }) => {
  await page.goto('/builder')
  // ensure we have a skill to differentiate templates
  await page.getByRole('button', { name: 'Add skill' }).click()
  await page.getByRole('textbox', { name: 'Skill' }).fill('Test Skill')
  // pick Modern - should show skill bar progressbar
  await page.getByRole('radio', { name: /Modern/ }).click()
  await expect(page.getByRole('radio', { name: /Modern/ })).toHaveAttribute('aria-checked', 'true')
  // Modern preview has skill bars (progressbar)
  await expect(page.getByRole('progressbar').first()).toBeVisible()
  // pick ATS Clean - no progressbar
  await page.getByRole('radio', { name: /ATS Clean/ }).click()
  await expect(page.getByRole('radio', { name: /ATS Clean/ })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  // pick Minimal
  await page.getByRole('radio', { name: /Minimal/ }).click()
  await expect(page.getByRole('radio', { name: /Minimal/ })).toHaveAttribute('aria-checked', 'true')
})
