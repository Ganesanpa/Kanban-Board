import { beforeEach, describe, expect, it } from 'vitest'
import { useBoardStore } from './boardStore'
import { findIntegrityIssues } from './integrity'
import { captureBoard, captureColumn, captureTask } from './snapshots'

const state = () => useBoardStore.getState()

function setup() {
  const boardId = state().createBoard({ title: 'B' })
  const [todo, doing] = state().boards[boardId].columnIds
  const a = state().addTask(todo, 'A')!
  const b = state().addTask(todo, 'B')!
  const c = state().addTask(todo, 'C')!
  const d = state().addTask(doing, 'D')!
  return { boardId, todo, doing, a, b, c, d }
}

describe('restoring deleted items', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('puts a deleted task back at its original position', () => {
    const { todo, a, b, c } = setup()
    const snapshot = captureTask(state(), b)!
    state().deleteTask(b)
    expect(state().columns[todo].taskIds).toEqual([a, c])

    expect(state().restoreTask(snapshot)).toBe(true)
    expect(state().columns[todo].taskIds).toEqual([a, b, c])
    expect(state().tasks[b]).toEqual(snapshot.task)
    expect(findIntegrityIssues(state())).toEqual([])
  })

  it('refuses to restore a task whose column was deleted', () => {
    const { todo, a } = setup()
    const snapshot = captureTask(state(), a)!
    state().deleteTask(a)
    state().deleteColumn(todo)

    expect(state().restoreTask(snapshot)).toBe(false)
    expect(state().tasks[a]).toBeUndefined()
  })

  it('refuses to restore the same task twice', () => {
    const { todo, a } = setup()
    const snapshot = captureTask(state(), a)!
    state().deleteTask(a)

    expect(state().restoreTask(snapshot)).toBe(true)
    expect(state().restoreTask(snapshot)).toBe(false)
    expect(state().columns[todo].taskIds.filter((id) => id === a)).toHaveLength(1)
  })

  it('drops references to members and labels removed in the meantime', () => {
    const { boardId, a } = setup()
    state().addMember(boardId, 'Asha')
    const memberId = state().boards[boardId].members[0].id
    state().updateTask(a, { assigneeId: memberId, labelIds: ['bug'] })

    const snapshot = captureTask(state(), a)!
    state().deleteTask(a)
    state().removeMember(boardId, memberId)
    state().removeLabel(boardId, 'bug')
    state().restoreTask(snapshot)

    expect(state().tasks[a]).toMatchObject({ assigneeId: null, labelIds: [] })
    expect(findIntegrityIssues(state())).toEqual([])
  })

  it('restores a column with its tasks at the original position', () => {
    const { boardId, doing, d } = setup()
    const order = state().boards[boardId].columnIds
    const snapshot = captureColumn(state(), doing)!
    state().deleteColumn(doing)
    expect(state().tasks[d]).toBeUndefined()

    expect(state().restoreColumn(snapshot)).toBe(true)
    expect(state().boards[boardId].columnIds).toEqual(order)
    expect(state().columns[doing].taskIds).toEqual([d])
    expect(findIntegrityIssues(state())).toEqual([])
  })

  it('restores a whole board', () => {
    const { boardId } = setup()
    const snapshot = captureBoard(state(), boardId)!
    state().deleteBoard(boardId)
    expect(Object.keys(state().tasks)).toHaveLength(0)

    expect(state().restoreBoard(snapshot)).toBe(true)
    expect(state().boards[boardId]).toEqual(snapshot.board)
    expect(Object.keys(state().tasks)).toHaveLength(4)
    expect(findIntegrityIssues(state())).toEqual([])
    expect(state().restoreBoard(snapshot)).toBe(false)
  })

  it('returns null when capturing something that does not exist', () => {
    expect(captureTask(state(), 'nope')).toBeNull()
    expect(captureColumn(state(), 'nope')).toBeNull()
    expect(captureBoard(state(), 'nope')).toBeNull()
  })
})