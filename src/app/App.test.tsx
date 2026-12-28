import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { useThemeStore } from '@/stores/themeStore'
import App from './App'

/** jsdom has no matchMedia, so tests provide a minimal one. */
function mockSystemTheme(dark: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: dark,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  })
}

describe('App theme', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia')
    useThemeStore.setState({ theme: 'system' })
    document.documentElement.classList.remove('dark')
  })

  it('applies the dark class when the theme is "dark"', () => {
    useThemeStore.setState({ theme: 'dark' })
    render(<App />)
    expect(document.documentElement).toHaveClass('dark')
  })

  it('follows the OS setting when the theme is "system"', () => {
    mockSystemTheme(true)
    useThemeStore.setState({ theme: 'system' })
    render(<App />)
    expect(document.documentElement).toHaveClass('dark')
  })
})