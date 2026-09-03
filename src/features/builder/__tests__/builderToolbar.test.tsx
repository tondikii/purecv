import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach } from 'vitest'

import { TemplatePickerSegmented } from '../template-picker-segmented'
import { BuilderToolbar } from '../builder-toolbar'
import { useResumeStore } from '../../../stores/resumeStore'
import { useUiStore } from '../../../stores/uiStore'

function seed() {
  useUiStore.setState({ templateId: 'ats-clean', previewTab: 'form', isDark: false })
  useResumeStore.setState({
    data: {
      personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      languages: [],
      projects: [],
      meta: {
        templateId: 'ats-clean',
        updatedAt: new Date().toISOString(),
        showMadeWithPureCV: false,
      },
    },
  })
}

describe('TemplatePickerSegmented', () => {
  beforeEach(seed)

  it('switches template and persists to resume meta', async () => {
    const user = userEvent.setup()
    render(<TemplatePickerSegmented />)

    const modern = screen.getByRole('radio', { name: /Modern/ })
    expect(modern).toHaveAttribute('aria-checked', 'false')

    await user.click(modern)
    expect(useUiStore.getState().templateId).toBe('modern')
    expect(useResumeStore.getState().data.meta.templateId).toBe('modern')
    expect(modern).toHaveAttribute('aria-checked', 'true')
  })
})

describe('BuilderToolbar', () => {
  beforeEach(seed)

  it('shows the template switcher, Download PDF and backup tools in the menu', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <BuilderToolbar />
      </MemoryRouter>,
    )

    // Download PDF is present (desktop + mobile both render in jsdom)
    expect(screen.getAllByRole('button', { name: 'Download PDF' }).length).toBeGreaterThan(0)

    // Template switcher is available (inline on desktop, in the menu on mobile)
    expect(screen.getAllByRole('radio', { name: /Modern/ }).length).toBeGreaterThan(0)

    // Open the Tools/Menu overflow and find the backup actions
    const menuButtons = screen.getAllByRole('button', { name: /Tools|Menu/ })
    await user.click(menuButtons[0])
    expect(screen.getByRole('menuitem', { name: /Load sample/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Export JSON/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Import JSON/ })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Clear resume/ })).toBeInTheDocument()
  })
})
