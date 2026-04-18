import { create } from 'zustand'

interface ErrorModalState {
  isOpen: boolean
  title: string
  message: string
  showError: (message: string, title?: string) => void
  closeError: () => void
}

export const useErrorStore = create<ErrorModalState>((set) => ({
  isOpen: false,
  title: 'Error',
  message: '',
  showError: (message: string, title: string = 'Error') => set({ isOpen: true, title, message }),
  closeError: () => set({ isOpen: false, title: 'Error', message: '' })
}))
