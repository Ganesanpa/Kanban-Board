import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { isTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme'
import { storage } from '@/services/storage'

interface ThemeStore {
  theme: Theme
  setTheme: (theme: Theme) => void
}

interface PersistedTheme {
  theme: Theme
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: THEME_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage<PersistedTheme>(() => storage),
      partialize: (state) => ({ theme: state.theme }),
      // Saved data is untrusted: anything that isn't a valid theme is ignored.
      merge: (persisted, current) => {
        const saved = (persisted as { theme?: unknown } | null | undefined)?.theme
        return { ...current, theme: isTheme(saved) ? saved : current.theme }
      },
    },
  ),
)