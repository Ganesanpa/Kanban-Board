export type Theme = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

/** Must match the key read by the inline script in index.html. */
export const THEME_STORAGE_KEY = 'kanban-theme'

/** The `background` token of each theme, used for the mobile browser's address bar. */
const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#f7f8fa',
  dark: '#0b0d12',
}

const DARK_QUERY = '(prefers-color-scheme: dark)'

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system'
}

/** Turns the user's choice into the theme that is actually shown. */
export function resolveTheme(theme: Theme, systemDark: boolean): ResolvedTheme {
  if (theme === 'system') return systemDark ? 'dark' : 'light'
  return theme
}

/** Safe where matchMedia doesn't exist (tests, very old browsers). */
export function getSystemDark(): boolean {
  if (typeof window.matchMedia !== 'function') return false
  return window.matchMedia(DARK_QUERY).matches
}

/** Subscribes to OS theme changes. Returns an unsubscribe function. */
export function subscribeSystemTheme(onChange: () => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Applies a theme to the page. Does nothing to the class when it already
 * matches, which is the normal case on load (the inline script ran first).
 */
export function applyTheme(resolved: ResolvedTheme): void {
  const root = document.documentElement
  const dark = resolved === 'dark'

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[resolved])

  if (root.classList.contains('dark') === dark) return

  // Switch every color in one frame instead of animating each element.
  root.classList.add('theme-switching')
  root.classList.toggle('dark', dark)
  void root.offsetWidth // force a style recalculation while transitions are off
  root.classList.remove('theme-switching')
}