import { describe, expect, it } from 'vitest'
import type { Board, Column, Task } from '@/types'
import { computeDashboardStats, getBoardProgress } from './stats'

const board: Board = {
  id: 'b1',
  title: 'B',
  description: '',
  color: '#000',
  columnIds: ['c1', 'c2'],
  members: [],
  labels: [],
  createdAt: '',
  updatedAt: '',
}

const column = (id: string, isDone: boolean, taskIds: string[]): Column => ({
  id,
  boardId: 'b1',
  title: id,
  taskIds,
  isDone,
})

const task = (overrides: Partial<Task>): Task => ({
  id: 't',
  boardId: 'b1',
  columnId: 'c1',
  title: 'Task',
  description: '',
  priority: 'medium',
  labelIds: [],
  assigneeId: null,
  dueDate: null,
  checklist: [],
  createdAt: '',
  updatedAt: '',
  ...overrides,
})

describe('getBoardProgress', () => {
  it('counts tasks in done columns as completed', () => {
    const columns = {
      c1: column('c1', false, ['t1', 't2', 't3']),
      c2: column('c2', true, ['t4']),
    }
    expect(getBoardProgress(board, columns)).toEqual({
      total: 4,
      done: 1,
      percent: 25,
    })
  })

  it('returns 0 percent for a board with no tasks', () => {
    const columns = { c1: column('c1', false, []), c2: column('c2', true, []) }
    expect(getBoardProgress(board, columns).percent).toBe(0)
  })
})

describe('computeDashboardStats', () => {
  const columns = {
    c1: column('c1', false, ['t1', 't2', 't3']),
    c2: column('c2', true, ['t4']),
  }

  it('splits tasks into completed and pending', () => {
    const tasks = {
      t1: task({ id: 't1' }),
      t2: task({ id: 't2' }),
      t3: task({ id: 't3' }),
      t4: task({ id: 't4', columnId: 'c2' }),
    }
    const stats = computeDashboardStats({ b1: board }, columns, tasks, '2026-11-12')
    expect(stats).toMatchObject({ boards: 1, total: 4, completed: 1, pending: 3 })
  })

  it('flags only past-due tasks that are not completed', () => {
    const tasks = {
      t1: task({ id: 't1', dueDate: '2026-11-11' }), // overdue
      t2: task({ id: 't2', dueDate: '2026-11-12' }), // due today, not overdue
      t3: task({ id: 't3', dueDate: '2026-12-01' }), // future
      t4: task({ id: 't4', columnId: 'c2', dueDate: '2026-01-01' }), // done, so not overdue
    }
    const stats = computeDashboardStats({ b1: board }, columns, tasks, '2026-11-12')
    expect(stats.overdue).toBe(1)
  })
})