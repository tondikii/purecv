import { test, expect } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

test.describe('create-to-export', () => {
  test('blank → fill → switch 3 templates → Download PDF non-empty', async ({ page }) => {
    await page.goto('/builder')
    await expect(page.getByText('Personal Info')).toBeVisible()

    // Fill personal info
    await page.getByLabel('Full name').fill('E2E Tester')
    await page.getByLabel('Job title', { exact: true }).fill('Engineer')
    await page.getByLabel('Email').fill('e2e@example.com')

    // Add 2 experiences
    const addExp = page.getByRole('button', { name: 'Add experience' })
    await addExp.click()
    await page.getByLabel('Role', { exact: true }).first().fill('Frontend Engineer')
    await page.getByLabel('Company').first().fill('Test Co')
    // Use DateField for dates
    const startButtons = page.getByRole('button', { name: /Select date/i })
    await startButtons.first().click()
    await page.getByRole('button', { name: 'Mar' }).first().click()
    await addExp.click()
    await page.getByLabel('Role', { exact: true }).nth(1).fill('Backend Engineer')
    await page.getByLabel('Company').nth(1).fill('Other Co')

    // Education
    await page.getByRole('button', { name: 'Add education' }).click()
    await page.getByRole('combobox', { name: 'Degree' }).fill('BSc CS')

    // Skills via TagInput
    await page.getByRole('button', { name: 'Add category' }).click()
    await page.getByLabel('Skills').fill('React')
    await page.getByLabel('Skills').press('Enter')

    // Switch 3 templates
    for (const tmpl of ['ATS Clean', 'Minimal', 'Modern'] as const) {
      await page.getByRole('radio', { name: new RegExp(tmpl) }).click()
      await expect(page.getByRole('radio', { name: new RegExp(tmpl) })).toHaveAttribute(
        'aria-checked',
        'true',
      )
    }

    // Download PDF — wait for download
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF' }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/Prosume.*\.pdf/)
    const dlPath = await download.path()
    expect(dlPath).toBeTruthy()
    const stat = fs.statSync(dlPath!)
    expect(stat.size).toBeGreaterThan(1000)
  })

  test('load sample → preview → export', async ({ page }) => {
    await page.goto('/builder')
    await page
      .getByRole('button', { name: /Tools|Menu/ })
      .first()
      .click()
    await page.getByRole('menuitem', { name: 'Load sample' }).click()
    await expect(page.getByText('Alex Morgan').first()).toBeVisible()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF' }).click(),
    ])
    const p = await download.path()
    expect(fs.statSync(p!).size).toBeGreaterThan(1000)
  })

  test('type → refresh → restored', async ({ page }) => {
    await page.goto('/builder')
    await page.getByLabel('Full name').fill('Persist Check')
    // wait for debounced autosave (300ms) to flush, with margin for slow engines (WebKit)
    await page.waitForTimeout(1500)
    await page.reload()
    // WebKit can hydrate slowly under parallel load — generous timeout
    await expect(page.getByLabel('Full name')).toHaveValue('Persist Check', { timeout: 15000 })
  })

  test('export JSON → clear → import → restored', async ({ page }) => {
    await page.goto('/builder')
    await page.getByLabel('Full name').fill('JSON Test')
    await page.waitForTimeout(1500)

    // Export JSON — via Tools menu
    await page
      .getByRole('button', { name: /Tools|Menu/ })
      .first()
      .click()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('menuitem', { name: 'Export JSON' }).click(),
    ])
    const dlPath = await download.path()
    expect(dlPath).toBeTruthy()
    const jsonText = fs.readFileSync(dlPath!, 'utf-8')
    expect(jsonText).toContain('JSON Test')

    // Clear (custom confirm dialog) — via Tools menu
    await page
      .getByRole('button', { name: /Tools|Menu/ })
      .first()
      .click()
    await page.getByRole('menuitem', { name: 'Clear resume' }).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await page.getByRole('button', { name: 'Clear' }).last().click()
    await expect(page.getByLabel('Full name')).toHaveValue('')

    // Import
    const tmpPath = path.join('/tmp', `prosume-import-${Date.now()}.json`)
    fs.writeFileSync(tmpPath, jsonText)
    const fileInput = page.locator('input[aria-label="Import JSON file"]')
    await fileInput.setInputFiles(tmpPath)
    await expect(page.getByLabel('Full name')).toHaveValue('JSON Test')
    fs.unlinkSync(tmpPath)
  })
})
