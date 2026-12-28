import { afterEach, describe, expect, it } from 'vitest'
import { applyTheme, isTheme, resolveTheme } from './theme'

describe('resolveTheme', () => {
  it('uses explicit choices and follows the OS only for "system"', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })
})

describe('isTheme', () => {
  it('accepts only the three valid values', () => {
    expect(['light', 'dark', 'system'].every(isTheme)).toBe(true)
    expect([null, undefined, 'blue', 1, {}].some(isTheme)).toBe(false)
  })
})

describe('applyTheme', () => {
  afterEach(() => {
    document.documentElement.className = ''
    document.head.querySelector('meta[name="theme-color"]')?.remove()
  })

  it('toggles the dark class and updates the theme-color meta tag', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)

    applyTheme('dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(meta.content).toBe('#0b0d12')

    applyTheme('light')
    expect(document.documentElement).not.toHaveClass('dark')
    expect(meta.content).toBe('#f7f8fa')
  })

  it('never leaves the temporary no-transition class behind', () => {
    applyTheme('dark')
    applyTheme('light')
    expect(document.documentElement).not.toHaveClass('theme-switching')
  })
})