import { describe, expect, it } from 'vitest'
import type { Board, Column, Task } from '@/types'
import {
  computeFilteredLayout,countActiveFilters,
  DEFAULT_FILTERS,
  getVisibleTaskIds,
  isViewActive,
  matchesFilters,
  parseFilters,
  sanitizeFilters,
  serializeFilters,
  UNASSIGNED,
  type DueFilter,
  type FilterState,
} from './filters'

const TODAY = '2026-11-12'
const ctx = { isDone: false, today: TODAY, weekEnd: '2026-11-19' }

const task = (overrides: Partial<Task> = {}): Task => ({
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

const filters = (overrides: Partial<FilterState> = {}): FilterState => ({
  ...DEFAULT_FILTERS,
  ...overrides,
})

describe('countActiveFilters', () => {
  it('counts the collapsible filters and ignores the search text', () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0)
    expect(countActiveFilters(filters({ query: 'docs' }))).toBe(0)
    expect(
      countActiveFilters(
        filters({ priorities: ['high'], due: 'week', sort: 'due' }),
      ),
    ).toBe(3)
  })
})

describe('parseFilters', () => {
  it('returns the defaults for an empty query string', () => {
    expect(parseFilters(new URLSearchParams())).toEqual(DEFAULT_FILTERS)
  })

  it('reads valid values', () => {
    const params = new URLSearchParams(
      'q=docs&priority=high,low&labels=bug,feature&assignee=none&due=week&sort=due',
    )
    expect(parseFilters(params)).toEqual({
      query: 'docs',
      priorities: ['low', 'high'],
      labelIds: ['bug', 'feature'],
      assignee: 'none',
      due: 'week',
      sort: 'due',
    })
  })

  it('ignores invalid values and removes duplicates', () => {
    const params = new URLSearchParams(
      'q=%20%20&priority=urgent,high,high&due=soon&sort=random',
    )
    expect(parseFilters(params)).toEqual({
      ...DEFAULT_FILTERS,
      priorities: ['high'],
    })
  })
})

describe('serializeFilters', () => {
  it('omits defaults so a clean board has a clean URL', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('')
  })

  it('round-trips through parseFilters', () => {
    const state = filters({
      query: 'fix bug',
      priorities: ['high'],
      labelIds: ['bug'],
      assignee: 'abc',
      due: 'overdue',
      sort: 'priority',
    })
    expect(parseFilters(serializeFilters(state))).toEqual(state)
  })
})

describe('sanitizeFilters', () => {
  it('drops unknown labels and assignees but keeps "unassigned"', () => {
    const labels = [{ id: 'bug', name: 'Bug', color: '#f00' }]
    const members = [{ id: 'm1', name: 'Asha', color: '#000' }]

    const cleaned = sanitizeFilters(
      filters({ labelIds: ['bug', 'ghost'], assignee: 'ghost' }),
      labels,
      members,
    )
    expect(cleaned).toMatchObject({ labelIds: ['bug'], assignee: '' })

    expect(
      sanitizeFilters(filters({ assignee: UNASSIGNED }), labels, members).assignee,
    ).toBe(UNASSIGNED)
    expect(
      sanitizeFilters(filters({ assignee: 'm1' }), labels, members).assignee,
    ).toBe('m1')
  })
})

describe('isViewActive', () => {
  it('is false for the defaults and true for any filter or a non-manual sort', () => {
    expect(isViewActive(DEFAULT_FILTERS)).toBe(false)
    expect(isViewActive(filters({ sort: 'due' }))).toBe(true)
    expect(isViewActive(filters({ query: 'x' }))).toBe(true)
    expect(isViewActive(filters({ due: 'none' }))).toBe(true)
  })
})

describe('matchesFilters', () => {
  it('matches every search word, case-insensitively, across title, description and checklist', () => {
    const t = task({
      title: 'Fix Login bug',
      description: 'Users cannot sign in',
      checklist: [{ id: '1', text: 'Write regression test', done: false }],
    })
    expect(matchesFilters(t, filters({ query: 'login' }), ctx)).toBe(true)
    expect(matchesFilters(t, filters({ query: 'SIGN IN' }), ctx)).toBe(true)
    expect(matchesFilters(t, filters({ query: 'regression login' }), ctx)).toBe(true)
    expect(matchesFilters(t, filters({ query: 'login payment' }), ctx)).toBe(false)
  })

  it('matches any of the selected priorities', () => {
    const t = task({ priority: 'high' })
    expect(matchesFilters(t, filters({ priorities: ['high', 'low'] }), ctx)).toBe(true)
    expect(matchesFilters(t, filters({ priorities: ['medium'] }), ctx)).toBe(false)
  })

  it('matches tasks that have at least one selected label', () => {
    const t = task({ labelIds: ['bug'] })
    expect(matchesFilters(t, filters({ labelIds: ['bug', 'docs'] }), ctx)).toBe(true)
    expect(matchesFilters(t, filters({ labelIds: ['docs'] }), ctx)).toBe(false)
  })

  it('filters by assignee, including "unassigned"', () => {
    const assigned = task({ assigneeId: 'm1' })
    const unassigned = task({ assigneeId: null })

    expect(matchesFilters(assigned, filters({ assignee: 'm1' }), ctx)).toBe(true)
    expect(matchesFilters(assigned, filters({ assignee: 'm2' }), ctx)).toBe(false)
    expect(matchesFilters(assigned, filters({ assignee: UNASSIGNED }), ctx)).toBe(false)
    expect(matchesFilters(unassigned, filters({ assignee: UNASSIGNED }), ctx)).toBe(true)
  })

  it('filters by due state', () => {
    const due = (dueDate: string | null, value: DueFilter) =>
      matchesFilters(task({ dueDate }), filters({ due: value }), ctx)

    expect(due('2026-11-11', 'overdue')).toBe(true)
    expect(due('2026-11-12', 'overdue')).toBe(false)

    expect(due('2026-11-12', 'today')).toBe(true)
    expect(due('2026-11-13', 'today')).toBe(false)

    expect(due('2026-11-12', 'week')).toBe(true)
    expect(due('2026-11-19', 'week')).toBe(true)
    expect(due('2026-11-20', 'week')).toBe(false)
    expect(due('2026-11-11', 'week')).toBe(false)

    expect(due(null, 'none')).toBe(true)
    expect(due('2026-11-12', 'none')).toBe(false)
    expect(due(null, 'overdue')).toBe(false)
  })

  it('never treats completed tasks as overdue, due today or due soon', () => {
    const done = { ...ctx, isDone: true }
    const match = (dueDate: string | null, value: DueFilter) =>
      matchesFilters(task({ dueDate }), filters({ due: value }), done)

    expect(match('2026-11-11', 'overdue')).toBe(false)
    expect(match('2026-11-12', 'today')).toBe(false)
    expect(match('2026-11-13', 'week')).toBe(false)
    expect(match(null, 'none')).toBe(true)
  })
})

describe('getVisibleTaskIds', () => {
  const tasks: Record<string, Task> = {
    a: task({ id: 'a', priority: 'low', dueDate: '2026-12-01' }),
    b: task({ id: 'b', priority: 'high', dueDate: null }),
    c: task({ id: 'c', priority: 'medium', dueDate: '2026-11-20' }),
    d: task({ id: 'd', priority: 'high', dueDate: null }),
  }
  const ids = ['a', 'b', 'c', 'd']

  it('sorts by priority, high first, keeping manual order for ties', () => {
    expect(
      getVisibleTaskIds(ids, tasks, filters({ sort: 'priority' }), false, TODAY),
    ).toEqual(['b', 'd', 'c', 'a'])
  })

  it('sorts by due date, earliest first, with undated tasks last', () => {
    expect(
      getVisibleTaskIds(ids, tasks, filters({ sort: 'due' }), false, TODAY),
    ).toEqual(['c', 'a', 'b', 'd'])
  })

  it('filters first, then sorts, and skips ids that have no task', () => {
    const result = getVisibleTaskIds(
      ['a', 'missing', 'b', 'c', 'd'],
      tasks,
      filters({ priorities: ['high', 'low'], sort: 'priority' }),
      false,
      TODAY,
    )
    expect(result).toEqual(['b', 'd', 'a'])
  })
})

describe('computeFilteredLayout', () => {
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
  const columns: Record<string, Column> = {
    c1: { id: 'c1', boardId: 'b1', title: 'A', taskIds: ['a', 'b'], isDone: false },
    c2: { id: 'c2', boardId: 'b1', title: 'B', taskIds: ['d'], isDone: true },
  }
  const tasks: Record<string, Task> = {
    a: task({ id: 'a', priority: 'high' }),
    b: task({ id: 'b', priority: 'low' }),
    d: task({ id: 'd', priority: 'high', columnId: 'c2' }),
  }

  it('returns no layout when nothing is filtered or sorted', () => {
    expect(computeFilteredLayout(board, columns, tasks, DEFAULT_FILTERS, TODAY)).toEqual({
      visible: null,
      shown: 0,
      total: 0,
    })
  })

  it('returns the visible ids per column with shown and total counts', () => {
    const result = computeFilteredLayout(
      board,
      columns,
      tasks,
      filters({ priorities: ['high'] }),
      TODAY,
    )
    expect(result).toEqual({
      visible: { c1: ['a'], c2: ['d'] },
      shown: 2,
      total: 3,
    })
  })
})