import { test, expect } from '@playwright/test'

test('builder mobile tab switch shows preview', async ({ page }) => {
  await page.goto('/builder')
  await expect(page.getByText('Personal Info')).toBeVisible()
  // mobile viewport
  await page.setViewportSize({ width: 375, height: 800 })
  // preview tab visible in mobile
  const previewTab = page.getByRole('tab', { name: 'Preview' })
  await expect(previewTab).toBeVisible()
  await previewTab.click()
  await expect(page.getByText('Preview updates as you type')).toBeVisible()
  // form should be hidden after switching to preview on mobile
  await expect(page.getByText('Personal Info')).toBeHidden()

  // switch back to form
  await page.getByRole('tab', { name: 'Form' }).click()
  await expect(page.getByText('Personal Info')).toBeVisible()
})

test('builder desktop shows both form and preview', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/builder')
  await expect(page.getByText('Personal Info')).toBeVisible()
  await expect(page.getByText('Preview updates as you type')).toBeVisible()
})

test('preview paper is mobile responsive with no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/builder')
  // fill a name so the paper renders
  await page.getByLabel('Full name').fill('Mobile Test')
  await page.getByRole('tab', { name: 'Preview' }).click()
  await expect(page.getByText('A4 preview · updates as you type')).toBeVisible()
  await page.waitForTimeout(300)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow).toBe(false)
  // paper is visible within the viewport
  const paper = page.locator('.shadow-md')
  await expect(paper).toBeVisible()
  const box = await paper.boundingBox()
  expect(box!.width).toBeLessThanOrEqual(375)
})

test('template picker switches preview', async ({ page }) => {
  await page.goto('/builder')
  // add a skill via badge input to differentiate templates
  await page.getByRole('button', { name: 'Add category' }).click()
  await page.getByLabel('Skills').fill('Test Skill')
  await page.getByLabel('Skills').press('Enter')
  // pick Modern - should show skill bar progressbar
  await page.getByRole('radio', { name: /Modern/ }).click()
  await expect(page.getByRole('radio', { name: /Modern/ })).toHaveAttribute('aria-checked', 'true')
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
