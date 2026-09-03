import { test, expect } from '@playwright/test'
import { demoResume } from '../../src/data/demoResume'
import type { ResumeData } from '../../src/types/resume'

test.describe('preview pagination', () => {
  test('content taller than one page continues on a new A4 sheet (no stretch, no crop)', async ({
    page,
  }) => {
    // Narrow viewport ⇒ the preview paper is CSS-zoomed (< 1×), which is the
    // case that exposed zoom-scale bugs in the page-break math.
    await page.setViewportSize({ width: 1000, height: 800 })
    await page.goto('/builder')
    await expect(page.getByText('Personal Info')).toBeVisible()

    // A resume guaranteed to overflow one A4 page.
    const long: ResumeData = {
      ...demoResume,
      experience: Array.from({ length: 8 }, (_, i) => ({
        id: `exp-${i}`,
        role: `Senior Product Marketing Manager ${i + 1}`,
        company: 'Northstar Labs — Global Growth Team',
        startDate: '2015-01',
        endDate: '2016-01',
        bullets: [
          'Led the end-to-end launch of a flagship analytics product across three regions, coordinating product, sales, and design teams and delivering 1,200 activated teams in the first month after general availability.',
          'Rewrote the entire onboarding email sequence and in-app checklists, cutting time-to-first-value from nine days to six and reducing setup-related support tickets by half within one quarter.',
          'Grew the newsletter open rate from 31% to 53% through systematic subject-line testing, list pruning, and a new send-time optimisation model shared with the lifecycle team.',
        ],
      })),
    }

    // Import through the real backup flow (Tools menu → Import JSON).
    await page.getByRole('button', { name: 'Menu' }).click()
    const chooserPromise = page.waitForEvent('filechooser')
    await page.getByRole('menuitem', { name: /Import JSON/ }).click()
    const chooser = await chooserPromise
    await chooser.setFiles({
      name: 'prosume-backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(long)),
    })
    await expect(page.getByText('Resume imported.')).toBeVisible()

    const frames = page.locator('[data-page]')
    await expect(frames.first()).toBeVisible()

    // Content must paginate onto additional sheets, not stretch or crop.
    await expect.poll(async () => frames.count(), { timeout: 10_000 }).toBeGreaterThanOrEqual(2)

    // Every sheet keeps the exact same A4 dimensions (ratio preserved).
    const count = await frames.count()
    const boxes = []
    for (let i = 0; i < count; i++) boxes.push(await frames.nth(i).boundingBox())
    for (const box of boxes) {
      expect(box).not.toBeNull()
      // All sheets are fixed A4; allow subpixel variance from the preview zoom.
      expect(Math.abs(box!.width - boxes[0]!.width)).toBeLessThan(3)
      expect(Math.abs(box!.height - boxes[0]!.height)).toBeLessThan(3)
      // A4 ratio ≈ 1.414 (height / width), allow small rendering tolerance.
      expect(box!.height / box!.width).toBeGreaterThan(1.38)
      expect(box!.height / box!.width).toBeLessThan(1.45)
    }

    // The tail of the resume must be fully visible on a later sheet — proof
    // that overflowing content continues instead of being cropped.
    const lastFrame = frames.nth(count - 1)
    await expect(lastFrame.getByText('Analytics 2.0 Launch Hub')).toBeVisible()

    // A page break must not duplicate or clip content across sheets: the entry
    // above is fully inside exactly one sheet's visible window.
    const visibleOccurrences = await page.evaluate(() => {
      const needle = 'Analytics 2.0 Launch Hub'
      let count = 0
      for (const frame of Array.from(document.querySelectorAll('[data-page]'))) {
        const win = frame.firstElementChild as HTMLElement | null
        if (!win) continue
        const winRect = win.getBoundingClientRect()
        const winBottom = winRect.top + winRect.height
        const heading = Array.from(win.querySelectorAll('h3')).find((h) =>
          h.textContent?.includes(needle),
        )
        if (!heading) continue
        const r = heading.getBoundingClientRect()
        // Fully inside this sheet's clip window ⇒ actually visible here.
        if (r.top >= winRect.top - 1 && r.bottom <= winBottom + 1) count++
      }
      return count
    })
    expect(visibleOccurrences).toBe(1)
  })
})
