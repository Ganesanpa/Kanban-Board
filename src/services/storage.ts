import { toast } from 'sonner'
import type { StateStorage } from 'zustand/middleware'

/** True while saves are failing, so a broken session shows one warning, not hundreds. */
let saveFailing = false

/**
 * A safe wrapper around localStorage.
 * It never throws (private mode, quota exceeded), and it is the only place
 * that knows where data lives. A later phase could swap in IndexedDB or an
 * API without touching the stores.
 */
export const storage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
      saveFailing = false
    } catch (error) {
      console.error('Failed to save to storage', error)
      if (!saveFailing) {
        saveFailing = true
        toast.error(
          'Couldn’t save your changes. Browser storage may be full or turned off.',
          { id: 'storage-error', duration: 10000 },
        )
      }
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
      /* ignore */
    }
  },
}