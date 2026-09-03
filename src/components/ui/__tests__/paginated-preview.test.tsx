import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import type { ReactElement } from 'react'

import { PaginatedPreview } from '../paginated-preview'

// Mirrors the real templates: a single plain element root carrying the page
// chrome, with sections as direct children.
function makeTemplate(items: string[]): ReactElement {
  return (
    <div className="w-[210mm] min-h-[297mm] bg-white p-[14mm]">
      <header data-testid="sheet-header">Header</header>
      {items.map((it) => (
        <section key={it}>{it}</section>
      ))}
    </div>
  )
}

describe('PaginatedPreview', () => {
  it('renders fixed A4 page frames containing the template', () => {
    render(
      <PaginatedPreview>{makeTemplate(['Summary', 'Experience', 'Education'])}</PaginatedPreview>,
    )

    // Every page frame is a fixed A4 sheet (ratio preserved, never stretched).
    // The template renders twice by design: offscreen measure pass + pages.
    const frames = document.querySelectorAll('[data-page]')
    expect(frames.length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByTestId('sheet-header').length).toBeGreaterThanOrEqual(1)
  })

  it('keeps working when the child is not a single element', () => {
    render(
      <PaginatedPreview>
        <div>only child</div>
      </PaginatedPreview>,
    )
    expect(screen.getAllByText('only child').length).toBeGreaterThanOrEqual(1)
  })

  it('reports the page count once measured (no render loops)', () => {
    const onCount = vi.fn()
    render(
      <PaginatedPreview onPageCountChange={onCount}>{makeTemplate(['A', 'B'])}</PaginatedPreview>,
    )
    // jsdom lays out with zero heights → the paginator converges to 1 page and
    // must report it (exactly one measurement pass, no loops).
    expect(onCount).toHaveBeenCalledWith(1)
    expect(onCount).toHaveBeenCalledTimes(1)
  })
})
