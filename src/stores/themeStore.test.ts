import { beforeEach, describe, expect, it } from 'vitest'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { useThemeStore } from './themeStore'

const theme = () => useThemeStore.getState().theme

describe('themeStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useThemeStore.setState({ theme: 'system' })
  })

  it('saves only the theme choice', () => {
    useThemeStore.getState().setTheme('dark')
    const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY)!)
    expect(saved).toEqual({ state: { theme: 'dark' }, version: 1 })
  })

  it('restores a saved choice', () => {
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ state: { theme: 'dark' }, version: 1 }),
    )
    useThemeStore.persist.rehydrate()
    expect(theme()).toBe('dark')
  })

  it('ignores invalid saved values', () => {
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ state: { theme: 'purple' }, version: 1 }),
    )
    useThemeStore.persist.rehydrate()
    expect(theme()).toBe('system')
  })
})