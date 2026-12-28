import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBoardStore } from './boardStore'
import { findIntegrityIssues } from './integrity'
import {
  BOARD_BACKUP_KEY,
  BOARD_STORAGE_KEY,
  BOARD_STORAGE_VERSION,
} from './persistence'

const state = () => useBoardStore.getState()
const readSaved = () => JSON.parse(localStorage.getItem(BOARD_STORAGE_KEY)!)
const empty = () => useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })

/** Creates real data through the store, which also saves it to localStorage. */
function seed() {
  const boardId = state().createBoard({ title: 'Saved' })
  const [todo] = state().boards[boardId].columnIds
  const a = state().addTask(todo, 'A')!
  const b = state().addTask(todo, 'B')!
  return { boardId, todo, a, b, saved: readSaved() }
}

/*
 * localStorage is synchronous, so persist.rehydrate() has finished by the time
 * it returns and the tests can assert on the next line.
 */
describe('board persistence', () => {
  beforeEach(() => {
    localStorage.clear()
    empty()
  })

  it('saves data in a versioned envelope, without actions', () => {
    const { boardId, saved } = seed()

    expect(saved.version).toBe(BOARD_STORAGE_VERSION)
    expect(Object.keys(saved.state).sort()).toEqual(['boards', 'columns', 'tasks'])
    expect(saved.state.boards[boardId].title).toBe('Saved')
  })

  it('loads saved data and keeps the store actions', () => {
    const { a, saved } = seed()
    empty()
    expect(state().tasks[a]).toBeUndefined()

    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(saved))
    useBoardStore.persist.rehydrate()

    expect(state().tasks[a].title).toBe('A')
    expect(typeof state().createBoard).toBe('function')
  })

  it('survives unparseable JSON and keeps a backup copy', () => {
    const { boardId } = seed()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    localStorage.setItem(BOARD_STORAGE_KEY, '{not valid json')
    expect(() => useBoardStore.persist.rehydrate()).not.toThrow()

    expect(state().boards[boardId]).toBeDefined()
    expect(localStorage.getItem(BOARD_BACKUP_KEY)).toBe('{not valid json')
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })

  it('drops invalid entities and repairs what is left', () => {
    const { boardId, a, b, saved } = seed()
    saved.state.tasks[a].dueDate = 'garbage'
    saved.state.boards.broken = { id: 'broken', title: 'Missing fields' }

    empty()
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(saved))
    useBoardStore.persist.rehydrate()

    expect(state().boards.broken).toBeUndefined()
    expect(state().boards[boardId]).toBeDefined()
    expect(state().tasks[a]).toBeUndefined()
    expect(state().tasks[b]).toBeDefined()
    expect(findIntegrityIssues(state())).toEqual([])
  })

  it('migrates data saved under an older version and re-saves it', () => {
    const { a, saved } = seed()
    saved.version = 0
    empty()

    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(saved))
    useBoardStore.persist.rehydrate()

    expect(state().tasks[a]).toBeDefined()
    expect(readSaved().version).toBe(BOARD_STORAGE_VERSION)
  })
})