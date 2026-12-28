import { useSyncExternalStore } from 'react'
import {
  getSystemDark,
  resolveTheme,
  subscribeSystemTheme,
  type ResolvedTheme,
} from '@/lib/theme'
import { useThemeStore } from '@/stores/themeStore'

/** The theme actually in effect: the user's choice combined with the OS setting. */
export function useResolvedTheme(): ResolvedTheme {
  const theme = useThemeStore((s) => s.theme)
  const systemDark = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemDark,
    () => false, // server snapshot; unused in this client-only app but required by the API
  )
  return resolveTheme(theme, systemDark)
}