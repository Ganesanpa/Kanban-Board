import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { storage } from '@/services/storage'

interface UiState {
  sidebarCollapsed: boolean
  mobileNavOpen: boolean
  createBoardOpen: boolean
  /** The task currently open in the edit modal, if any. */
  activeTaskId: string | null
}

interface UiActions {
  toggleSidebar: () => void
  setMobileNavOpen: (open: boolean) => void
  setCreateBoardOpen: (open: boolean) => void
  openTask: (taskId: string) => void
  closeTask: () => void
}

export type UiStore = UiState & UiActions

interface PersistedUi {
  sidebarCollapsed: boolean
}

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      createBoardOpen: false,
      activeTaskId: null,

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      setCreateBoardOpen: (open) => set({ createBoardOpen: open }),
      openTask: (taskId) => set({ activeTaskId: taskId }),
      closeTask: () => set({ activeTaskId: null }),
    }),
    {
      name: 'kanban-ui',
      version: 1,
      storage: createJSONStorage<PersistedUi>(() => storage),
      // Dialogs and drawers must always start closed. Only the layout preference is saved.
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
      merge: (persisted, current) => {
        const saved = (persisted as { sidebarCollapsed?: unknown } | null | undefined)
          ?.sidebarCollapsed
        return {
          ...current,
          sidebarCollapsed:
            typeof saved === 'boolean' ? saved : current.sidebarCollapsed,
        }
      },
    },
  ),
)