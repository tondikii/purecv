import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'

import { ComboBox } from '../combobox'

describe('ComboBox', () => {
  it('renders a labeled combobox input', () => {
    render(
      <ComboBox
        label="Job title"
        options={['Engineer', 'Designer', 'Manager']}
        value=""
        onChange={() => {}}
      />,
    )
    expect(screen.getByLabelText('Job title')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('still accepts free text (options are suggestions only)', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [v, setV] = useState('')
      return (
        <ComboBox
          label="Job title"
          options={['Engineer']}
          value={v}
          onChange={(next) => {
            setV(next)
            onChange(next)
          }}
        />
      )
    }
    const onChange = vi.fn()
    render(<Harness />)
    await user.type(screen.getByLabelText('Job title'), 'Custom Role')
    expect(onChange).toHaveBeenLastCalledWith('Custom Role')
  })

  it('selecting a suggested option updates the value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ComboBox
        label="Role"
        options={['Engineer', 'Designer', 'Manager']}
        value=""
        onChange={onChange}
      />,
    )
    await user.type(screen.getByLabelText('Role'), 'Engineer')
    await user.click(await screen.findByRole('option', { name: 'Engineer' }))
    expect(onChange).toHaveBeenLastCalledWith('Engineer')
  })
})
