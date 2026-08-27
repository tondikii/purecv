import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import { ExportButton } from '../ExportButton'

describe('ExportButton', () => {
  it('renders disabled initially then enabled', async () => {
    render(<ExportButton />)
    const btn = screen.getByRole('button', { name: 'Download PDF' })
    expect(btn).toBeInTheDocument()
    // initially disabled due to isReady timeout
    expect(btn).toBeDisabled()
    // wait for ready
    await new Promise((r) => setTimeout(r, 400))
    expect(btn).toBeEnabled()
  })
})
