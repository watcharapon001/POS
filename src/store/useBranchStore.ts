import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface BranchState {
  selectedBranchId: string | null
  setSelectedBranchId: (id: string | null) => void
}

export const useBranchStore = create<BranchState>()(
  persist(
    (set) => ({
      selectedBranchId: null,
      setSelectedBranchId: (id) => set({ selectedBranchId: id }),
    }),
    { name: 'pos-branch' }
  )
)
