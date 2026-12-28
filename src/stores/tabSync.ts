import { THEME_STORAGE_KEY } from '@/lib/theme'
import { useBoardStore } from './boardStore'
import { BOARD_STORAGE_KEY } from './persistence'
import { useThemeStore } from './themeStore'

/**
 * Keeps several open tabs in step. The browser fires a `storage` event in every
 * OTHER tab when one tab writes to localStorage (never in the tab that wrote),
 * so reloading from storage cannot cause an echo loop.
 * Conflict rule: the last write wins, and all tabs end up with the same data.
 * Returns a cleanup function.
 */
export function installTabSync(): () => void {
  function handleStorage(event: StorageEvent) {
    if (event.storageArea !== localStorage) return
    // key === null means another tab called localStorage.clear().
    const everything = event.key === null

    if (everything || event.key === BOARD_STORAGE_KEY) {
      void useBoardStore.persist.rehydrate()
    }
    if (everything || event.key === THEME_STORAGE_KEY) {
      void useThemeStore.persist.rehydrate()
    }
  }

  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}