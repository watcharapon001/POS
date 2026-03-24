import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface LanguageState {
  language: 'en' | 'th'
  setLanguage: (lang: 'en' | 'th') => void
  toggleLanguage: () => void
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'th',
      setLanguage: (lang) => set({ language: lang }),
      toggleLanguage: () => set((state) => ({ language: state.language === 'en' ? 'th' : 'en' }))
    }),
    { name: 'pos-language' }
  )
)
