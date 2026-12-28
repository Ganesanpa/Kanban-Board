import { beforeEach, describe, expect, it } from 'vitest'
import type { EntityState } from '@/types'
import { useBoardStore } from './boardStore'
import { findIntegrityIssues, repairState } from './integrity'

const store = () => useBoardStore.getState()

/** A real, valid state built through the store's own actions. */
function healthy(): EntityState {
  const boardId = store().createBoard({ title: 'B' })
  const [todo, doing] = store().boards[boardId].columnIds
  store().addTask(todo, 'A')
  store().addTask(todo, 'B')
  store().addTask(doing, 'C')
  const { boards, columns, tasks } = store()
  return { boards, columns, tasks }
}

/** The healthy state with a dangling column, dangling task, bad refs and an orphan. */
function corrupt() {
  const base = healthy()
  const [boardId] = Object.keys(base.boards)
  const board = base.boards[boardId]
  const [todo] = board.columnIds
  const [taskId] = base.columns[todo].taskIds

  const broken: EntityState = {
    boards: {
      ...base.boards,
      [boardId]: { ...board, columnIds: [...board.columnIds, 'ghost-column'] },
    },
    columns: {
      ...base.columns,
      [todo]: {
        ...base.columns[todo],
        taskIds: [...base.columns[todo].taskIds, 'ghost-task'],
      },
    },
    tasks: {
      ...base.tasks,
      [taskId]: {
        ...base.tasks[taskId],
        columnId: 'elsewhere',
        assigneeId: 'ghost-member',
        labelIds: ['ghost-label'],
      },
      orphan: { ...base.tasks[taskId], id: 'orphan' },
    },
  }
  return { broken, boardId, board, todo, taskId }
}

describe('integrity', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('reports a healthy state as clean', () => {
    expect(findIntegrityIssues(healthy())).toEqual([])
  })

  it('detects dangling references, bad references and orphans', () => {
    const { broken } = corrupt()
    expect(findIntegrityIssues(broken)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('missing column'),
        expect.stringContaining('missing task'),
        expect.stringContaining('columnId'),
        expect.stringContaining('unknown member'),
        expect.stringContaining('unknown label'),
        expect.stringContaining('not in any column'),
      ]),
    )
  })

  it('repairs corrupted state so no issues remain', () => {
    const { broken, boardId, board, todo, taskId } = corrupt()
    const repaired = repairState(broken)

    expect(findIntegrityIssues(repaired)).toEqual([])
    expect(repaired.tasks.orphan).toBeUndefined()
    expect(Object.keys(repaired.tasks)).toHaveLength(3)
    expect(repaired.boards[boardId].columnIds).toEqual(board.columnIds)
    expect(repaired.tasks[taskId]).toMatchObject({
      columnId: todo,
      assigneeId: null,
      labelIds: [],
    })
  })

  it('returns the very same object when nothing needs repairing', () => {
    const state = healthy()
    expect(repairState(state)).toBe(state)
  })

  it('detects and removes duplicate references', () => {
    const state = healthy()
    const [boardId] = Object.keys(state.boards)
    const board = state.boards[boardId]
    const doubled: EntityState = {
      ...state,
      boards: {
        ...state.boards,
        [boardId]: {
          ...board,
          columnIds: [...board.columnIds, board.columnIds[0]],
        },
      },
    }

    expect(findIntegrityIssues(doubled)).toEqual([
      expect.stringContaining('more than once'),
    ])
    expect(repairState(doubled).boards[boardId].columnIds).toEqual(
      board.columnIds,
    )
  })

  it('stays consistent through a long sequence of store actions', () => {
    const boardId = store().createBoard({ title: 'B' })
    const [todo, doing, done] = store().boards[boardId].columnIds
    const a = store().addTask(todo, 'A')!
    const b = store().addTask(todo, 'B')!
    store().addTask(doing, 'C')
    store().addMember(boardId, 'Asha')
    const memberId = store().boards[boardId].members[0].id

    store().updateTask(a, { assigneeId: memberId, labelIds: ['bug'] })
    store().moveTask(a, done, 0)
    store().moveTask(b, doing, 0)
    store().addColumn(boardId, 'Review')
    store().removeMember(boardId, memberId)
    store().removeLabel(boardId, 'bug')
    store().deleteTask(b)
    store().deleteColumn(doing)
    expect(findIntegrityIssues(store())).toEqual([])

    store().deleteBoard(boardId)
    expect(findIntegrityIssues(store())).toEqual([])
  })
})