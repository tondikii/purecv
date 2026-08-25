import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'

import { DateField } from '../date-field'

describe('DateField', () => {
  it('renders value formatted and non-native', () => {
    const { container } = render(<DateField label="Start" value="2021-08" onChange={() => {}} />)
    expect(screen.getByText('Aug 2021')).toBeInTheDocument()
    expect(container.querySelector('input')).toBeNull()
    expect(container.querySelector('input[type="month"]')).toBeNull()
  })

  it('picks a month (YYYY-MM)', async () => {
    const user = userEvent.setup()
    let value = ''
    render(<DateField label="Start" value="" onChange={(v) => (value = v)} />)
    await user.click(screen.getByRole('button', { name: /Select date/i }))
    // Month mode is default: click "Mar"
    await user.click(screen.getByRole('button', { name: 'Mar' }))
    expect(value).toMatch(/^\d{4}-03$/)
  })

  it('picks a full date (YYYY-MM-DD)', async () => {
    const user = userEvent.setup()
    let value = ''
    render(<DateField label="Start" value="" onChange={(v) => (value = v)} />)
    await user.click(screen.getByRole('button', { name: /Select date/i }))
    // switch to Date mode
    await user.click(screen.getByRole('button', { name: 'Date' }))
    // click day 15 (react-day-picker labels days like "Saturday, August 15th, 2026")
    const day15 = screen.getByRole('button', { name: /^\w+, \w+ 15th, \d{4}$/ })
    await user.click(day15)
    expect(value).toMatch(/^\d{4}-\d{2}-15$/)
  })

  it('clears via clear button', async () => {
    const user = userEvent.setup()
    let value = '2021-08'
    render(<DateField label="Start" value="2021-08" onChange={(v) => (value = v)} />)
    await user.click(screen.getByRole('button', { name: 'Aug 2021' }))
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(value).toBe('')
  })
})
