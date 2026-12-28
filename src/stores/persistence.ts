import { createJSONStorage, type PersistOptions } from 'zustand/middleware'
import { storage } from '@/services/storage'
import type { EntityState } from '@/types'
// Type-only import: erased at build time, so no circular dependency with boardStore.
import type { BoardStore } from './boardStore'
import { repairState } from './integrity'
import { parseEntityState } from './schema'

export const BOARD_STORAGE_KEY = 'kanban-board-data'
export const BOARD_BACKUP_KEY = `${BOARD_STORAGE_KEY}.corrupt`
/** Bump this when the shape of saved data changes, and add a step to `migrate`. */
export const BOARD_STORAGE_VERSION = 1

/** Shape check (Zod), then relationship check (mark-and-sweep repair). Never throws. */
export function sanitizePersisted(raw: unknown): EntityState {
  return repairState(parseEntityState(raw))
}

export const persistOptions: PersistOptions<BoardStore, EntityState> = {
  name: BOARD_STORAGE_KEY,
  version: BOARD_STORAGE_VERSION,
  storage: createJSONStorage<EntityState>(() => storage),

  // Save data only: no actions, and no UI state.
  partialize: ({ boards, columns, tasks }) => ({ boards, columns, tasks }),

  /**
   * Runs only when the saved version differs from BOARD_STORAGE_VERSION.
   * For a future change, upgrade step by step:
   *   if (version < 2) state = addEstimateField(state)
   *   if (version < 3) state = renamePriorityValues(state)
   * Today there is only v1, so we just sanitize.
   */
  migrate: (persisted, _version) => sanitizePersisted(persisted),

  /**
   * Runs on every load, migrated or not. The saved data is always sanitized,
   * and `current` supplies the store's actions. `persisted` is undefined on a
   * first visit, which sanitizes to an empty state.
   */
  merge: (persisted, current) => ({
    ...current,
    ...sanitizePersisted(persisted),
  }),

  onRehydrateStorage: () => (_state, error) => {
    if (!error) return
    console.error('Could not read saved boards', error)
    // The next save would overwrite the unreadable data, so keep a copy for manual recovery.
    const raw = storage.getItem(BOARD_STORAGE_KEY)
    if (typeof raw === 'string') storage.setItem(BOARD_BACKUP_KEY, raw)
  },
}