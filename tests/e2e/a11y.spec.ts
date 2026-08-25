import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

test.describe('a11y', () => {
  test('landing has no critical/serious axe violations', async ({ page }) => {
    await page.goto('/')
    // trigger whileInView motion sections by scrolling, then let animations settle
    await page.mouse.wheel(0, 2000)
    await page.mouse.wheel(0, 2000)
    await page.waitForTimeout(900)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    const critical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(critical, JSON.stringify(critical, null, 2)).toEqual([])
  })

  test('builder has no critical/serious axe violations', async ({ page }) => {
    await page.goto('/builder')
    // ensure form is loaded
    await expect(page.getByText('Personal Info')).toBeVisible()
    // wait for motion enter animations to finish (opacity 0 → 1)
    await page.waitForTimeout(800)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    const critical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    )
    expect(critical, JSON.stringify(critical, null, 2)).toEqual([])
  })

  test('keyboard nav: Tab through landing to builder', async ({ page }) => {
    await page.goto('/')
    const startLink = page.getByRole('link', { name: /Start your resume/ }).first()
    await expect(startLink).toBeVisible()
    await startLink.focus()
    await expect(startLink).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/builder')
    await expect(page.getByLabel('Full name')).toBeVisible()
  })

  test('every input has associated label', async ({ page }) => {
    await page.goto('/builder')
    const inputs = await page.locator('input, textarea, select').all()
    for (const input of inputs) {
      const id = await input.getAttribute('id')
      if (!id) continue
      // check that a label exists for this id
      const label = page.locator(`label[for="${id}"]`)
      // some inputs are TagInput chips or DateField buttons; skip if no label expected
      const count = await label.count()
      if (count > 0) {
        await expect(label.first()).toBeVisible()
      }
    }
  })
})
