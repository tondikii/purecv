import { render } from '@testing-library/react'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'

import { Badge } from '../badge'
import { Button } from '../button'
import { Input } from '../input'
import { Section } from '../section'
import { Select } from '../select'
import { Textarea } from '../textarea'

describe('ui primitives', () => {
  it('Button renders and is accessible', async () => {
    const { container } = render(<Button>Click me</Button>)
    expect(container.querySelector('button')).toBeInTheDocument()
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('Input renders with label and no axe violations', async () => {
    const { container } = render(<Input label="Email" placeholder="you@example.com" />)
    expect(container.querySelector('label')).toHaveTextContent('Email')
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('Input with error has aria-invalid and alert', async () => {
    const { container } = render(<Input label="Email" error="Invalid email" defaultValue="bad" />)
    expect(container.querySelector('input')).toHaveAttribute('aria-invalid', 'true')
    expect(container.querySelector('[role="alert"]')).toHaveTextContent('Invalid email')
  })

  it('Textarea renders and is accessible', async () => {
    const { container } = render(<Textarea label="Summary" />)
    expect(container.querySelector('label')).toHaveTextContent('Summary')
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('Select renders and is accessible', async () => {
    const { container } = render(
      <Select label="Level">
        <option value="1">1</option>
        <option value="2">2</option>
      </Select>,
    )
    expect(container.querySelector('label')).toHaveTextContent('Level')
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('Section renders and is accessible', async () => {
    const { container } = render(
      <Section title="Experience">
        <p>Content</p>
      </Section>,
    )
    expect(container.querySelector('h2')).toHaveTextContent('Experience')
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('Badge renders', async () => {
    const { container } = render(<Badge>New</Badge>)
    expect(container.textContent).toBe('New')
  })
})
