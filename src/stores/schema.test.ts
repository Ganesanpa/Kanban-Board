import { describe, expect, it } from 'vitest'
import type { Board, Column, Task } from '@/types'
import { parseEntityState } from './schema'

const NOW = '2026-11-01T10:00:00.000Z'

const board: Board = {
  id: 'b1',
  title: 'B',
  description: '',
  color: '#6366f1',
  columnIds: ['c1'],
  members: [{ id: 'm1', name: 'Asha', color: '#000000' }],
  labels: [{ id: 'bug', name: 'Bug', color: '#ef4444' }],
  createdAt: NOW,
  updatedAt: NOW,
}
const column: Column = {
  id: 'c1',
  boardId: 'b1',
  title: 'To Do',
  taskIds: ['t1'],
  isDone: false,
}
const task: Task = {
  id: 't1',
  boardId: 'b1',
  columnId: 'c1',
  title: 'T',
  description: '',
  priority: 'medium',
  labelIds: [],
  assigneeId: null,
  dueDate: '2026-11-30',
  checklist: [],
  createdAt: NOW,
  updatedAt: NOW,
}

const valid = () => ({
  boards: { b1: board },
  columns: { c1: column },
  tasks: { t1: task },
})

describe('parseEntityState', () => {
  it('accepts well-formed data unchanged', () => {
    expect(parseEntityState(valid())).toEqual(valid())
  })

  it('drops entities with missing or wrongly typed fields', () => {
    const result = parseEntityState({
      ...valid(),
      boards: { b1: board, bad: { id: 'bad', title: 'No other fields' } },
      tasks: { t1: task, t2: { ...task, id: 't2', priority: 'urgent' } },
    })
    expect(Object.keys(result.boards)).toEqual(['b1'])
    expect(Object.keys(result.tasks)).toEqual(['t1'])
  })

  it('drops dates that would crash rendering', () => {
    const result = parseEntityState({
      ...valid(),
      boards: { b1: board, b2: { ...board, id: 'b2', updatedAt: 'yesterday' } },
      tasks: {
        t1: task,
        t2: { ...task, id: 't2', dueDate: 'garbage' },
        t3: { ...task, id: 't3', dueDate: '2026-02-30' },
      },
    })
    expect(Object.keys(result.boards)).toEqual(['b1'])
    expect(Object.keys(result.tasks)).toEqual(['t1'])
  })

  it('drops entities stored under a key that is not their id', () => {
    const result = parseEntityState({ ...valid(), tasks: { other: task } })
    expect(result.tasks).toEqual({})
  })

  it('returns an empty state for input that is not an object', () => {
    const empty = { boards: {}, columns: {}, tasks: {} }
    for (const input of [null, undefined, 'text', 42, [], { boards: 'x' }]) {
      expect(parseEntityState(input)).toEqual(empty)
    }
  })
})