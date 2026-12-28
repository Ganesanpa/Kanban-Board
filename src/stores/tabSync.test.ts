import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useBoardStore } from './boardStore'
import { BOARD_STORAGE_KEY } from './persistence'
import { installTabSync } from './tabSync'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { useThemeStore } from './themeStore'
const state = () => useBoardStore.getState()
const empty = () => useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })

/** Pretends another tab just wrote to localStorage. */
function fireStorageEvent(key: string | null) {
  window.dispatchEvent(
    new StorageEvent('storage', { key, storageArea: localStorage }),
  )
}

/**
 * Simulates "another tab saved a new board": storage holds a board
 * that this tab's in-memory store doesn't know about yet.
 */
function otherTabCreatesBoard(): string {
  const id = state().createBoard({ title: 'From another tab' })
  const raw = localStorage.getItem(BOARD_STORAGE_KEY)!
  empty()
  localStorage.setItem(BOARD_STORAGE_KEY, raw)
  return id
}

describe('tab sync', () => {
  let uninstall: () => void

  beforeEach(() => {
    localStorage.clear()
    empty()
    uninstall = installTabSync()
  })

  afterEach(() => uninstall())

  it('reloads the store when another tab saves', () => {
    const id = otherTabCreatesBoard()
    expect(state().boards[id]).toBeUndefined()

    fireStorageEvent(BOARD_STORAGE_KEY)
    expect(state().boards[id].title).toBe('From another tab')
  })

  it('ignores changes to unrelated keys', () => {
    const id = otherTabCreatesBoard()
    fireStorageEvent('something-else')
    expect(state().boards[id]).toBeUndefined()
  })

  it('stops listening after cleanup', () => {
    const id = otherTabCreatesBoard()
    uninstall()
    fireStorageEvent(BOARD_STORAGE_KEY)
    expect(state().boards[id]).toBeUndefined()
  })
})

 it('reloads the theme when another tab changes it', async () => {
  useThemeStore.setState({ theme: 'system' })

  localStorage.setItem(
    THEME_STORAGE_KEY,
    JSON.stringify({ state: { theme: 'dark' }, version: 1 }),
  )

  fireStorageEvent(THEME_STORAGE_KEY)

  await useThemeStore.persist.rehydrate()

  expect(useThemeStore.getState().theme).toBe('dark')
})