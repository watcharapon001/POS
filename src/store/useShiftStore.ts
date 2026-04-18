import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ShiftState {
  currentShift: { id: string, branch_id: string, opening_cash: number } | null;
  setCurrentShift: (shift: { id: string, branch_id: string, opening_cash: number } | null) => void;
}

export const useShiftStore = create<ShiftState>()(
  persist(
    (set) => ({
      currentShift: null,
      setCurrentShift: (shift) => set({ currentShift: shift }),
    }),
    {
      name: 'shift-storage',
    }
  )
)
