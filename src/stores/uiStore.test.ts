import { beforeEach, describe, expect, it } from 'vitest'
import { useUiStore } from './uiStore'

const KEY = 'kanban-ui'
const ui = () => useUiStore.getState()

describe('uiStore persistence', () => {
  beforeEach(() => {
    localStorage.clear()
    useUiStore.setState({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      createBoardOpen: false,
      activeTaskId: null,
    })
  })

  it('saves only the sidebar preference', () => {
    ui().toggleSidebar()
    ui().openTask('t1')

    const saved = JSON.parse(localStorage.getItem(KEY)!)
    expect(saved.state).toEqual({ sidebarCollapsed: true })
  })

  it('restores a saved preference', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ state: { sidebarCollapsed: true }, version: 1 }),
    )
    useUiStore.persist.rehydrate()
    expect(ui().sidebarCollapsed).toBe(true)
  })

  it('ignores invalid saved values', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ state: { sidebarCollapsed: 'yes' }, version: 1 }),
    )
    useUiStore.persist.rehydrate()
    expect(ui().sidebarCollapsed).toBe(false)
  })
})