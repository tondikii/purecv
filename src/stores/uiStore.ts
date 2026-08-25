import { create } from 'zustand'

import type { TemplateId } from './resumeStore'

type UiStore = {
  templateId: TemplateId
  previewTab: 'form' | 'preview'
  isDark: boolean
  setTemplateId: (id: TemplateId) => void
  setPreviewTab: (tab: 'form' | 'preview') => void
  setIsDark: (v: boolean) => void
}

export const useUiStore = create<UiStore>((set) => ({
  templateId: 'ats-clean',
  previewTab: 'form',
  isDark: false,
  setTemplateId: (templateId) => set({ templateId }),
  setPreviewTab: (previewTab) => set({ previewTab }),
  setIsDark: (isDark) => set({ isDark }),
}))
