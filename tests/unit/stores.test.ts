import { describe, it, expect } from 'vitest'

import { useResumeStore } from '../../src/stores/resumeStore'
import { useUiStore } from '../../src/stores/uiStore'

describe('stores', () => {
  it('resumeStore mounts without throw', () => {
    const state = useResumeStore.getState()
    expect(state.data).toBeDefined()
    expect(state.data.personalInfo).toBeDefined()
    expect(state.setPersonalInfo).toBeDefined()
    expect(state.setSummary).toBeDefined()
  })

  it('uiStore mounts without throw', () => {
    const state = useUiStore.getState()
    expect(state.templateId).toBeDefined()
    expect(state.setTemplateId).toBeDefined()
    expect(state.isDark).toBe(false)
  })

  it('uiStore toggles template and previewTab', () => {
    const s = useUiStore.getState()
    expect(s.templateId).toBe('ats-clean')
    s.setTemplateId('modern')
    expect(useUiStore.getState().templateId).toBe('modern')
    s.setPreviewTab('preview')
    expect(useUiStore.getState().previewTab).toBe('preview')
    s.setIsDark(true)
    expect(useUiStore.getState().isDark).toBe(true)
    // reset
    s.setTemplateId('ats-clean')
    s.setPreviewTab('form')
    s.setIsDark(false)
  })
})
