import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'
import { useBoardStore } from '@/stores/boardStore'
import {
  deleteBoardWithUndo,
  deleteColumnWithUndo,
  deleteTaskWithUndo,
} from './undoableDeletes'

vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}))

const state = () => useBoardStore.getState()

function setup() {
  const boardId = state().createBoard({ title: 'B' })
  const [todo] = state().boards[boardId].columnIds
  const a = state().addTask(todo, 'A')!
  const b = state().addTask(todo, 'B')!
  return { boardId, todo, a, b }
}

/** Simulates clicking "Undo" on the most recent toast. */
function pressUndo() {
  const [, options] = vi.mocked(toast).mock.lastCall!
  ;(options?.action as unknown as { onClick: () => void }).onClick()
}

describe('undoable deletes', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
    vi.clearAllMocks()
  })

  it('deletes a task, offers undo, and restores it in place', () => {
    const { todo, a, b } = setup()
    deleteTaskWithUndo(a)
    expect(state().tasks[a]).toBeUndefined()
    expect(toast).toHaveBeenCalledTimes(1)

    pressUndo()
    expect(state().columns[todo].taskIds).toEqual([a, b])
    expect(toast.success).toHaveBeenCalledWith('Restored')
  })

  it('restores a deleted column together with its tasks', () => {
    const { boardId, todo, a, b } = setup()
    deleteColumnWithUndo(todo)
    expect(state().columns[todo]).toBeUndefined()
    expect(state().tasks[a]).toBeUndefined()

    pressUndo()
    expect(state().boards[boardId].columnIds[0]).toBe(todo)
    expect(state().columns[todo].taskIds).toEqual([a, b])
  })

  it('restores a deleted board with everything in it', () => {
    const { boardId, a } = setup()
    deleteBoardWithUndo(boardId)
    expect(state().boards[boardId]).toBeUndefined()

    pressUndo()
    expect(state().boards[boardId]).toBeDefined()
    expect(state().tasks[a].title).toBe('A')
  })

  it('reports an error when the parent no longer exists', () => {
    const { todo, a } = setup()
    deleteTaskWithUndo(a)
    state().deleteColumn(todo)

    pressUndo()
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(state().tasks[a]).toBeUndefined()
  })
})