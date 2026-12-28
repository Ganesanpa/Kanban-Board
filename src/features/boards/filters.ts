import { addDaysISO } from '@/lib/date'
import type { Board, Column, Label, Member, Priority, Task } from '@/types'
import type { Layout } from './dnd'

export type DueFilter = 'any' | 'overdue' | 'today' | 'week' | 'none'
export type SortKey = 'manual' | 'priority' | 'due'

export interface FilterState {
  /** Words that must all appear in the title, description or checklist. */
  query: string
  /** Empty means "any priority". */
  priorities: Priority[]
  /** Empty means "any label". A task matches if it has at least one. */
  labelIds: string[]
  /** '' means anyone, UNASSIGNED means nobody, otherwise a member id. */
  assignee: string
  due: DueFilter
  sort: SortKey
}

export const UNASSIGNED = 'none'

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  priorities: [],
  labelIds: [],
  assignee: '',
  due: 'any',
  sort: 'manual',
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high']
const DUE_VALUES: DueFilter[] = ['any', 'overdue', 'today', 'week', 'none']
const SORT_VALUES: SortKey[] = ['manual', 'priority', 'due']

// ---------- URL <-> state ----------

function splitList(value: string | null): string[] {
  if (!value) return []
  return [...new Set(value.split(',').map((part) => part.trim()).filter(Boolean))]
}

/** Reads filters from the query string. Anything invalid falls back to the default. */
export function parseFilters(params: URLSearchParams): FilterState {
  const due = params.get('due')
  const sort = params.get('sort')
  const wanted = new Set(splitList(params.get('priority')))

  return {
    query: (params.get('q') ?? '').trim(),
    // Filtering PRIORITIES keeps a stable order and drops unknown values.
    priorities: PRIORITIES.filter((priority) => wanted.has(priority)),
    labelIds: splitList(params.get('labels')),
    assignee: params.get('assignee') ?? '',
    due: DUE_VALUES.includes(due as DueFilter) ? (due as DueFilter) : 'any',
    sort: SORT_VALUES.includes(sort as SortKey) ? (sort as SortKey) : 'manual',
  }
}

/** Writes filters to a query string. Defaults are omitted, so a clean board has a clean URL. */
export function serializeFilters(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams()
  const query = filters.query.trim()

  if (query) params.set('q', query)
  if (filters.priorities.length > 0) params.set('priority', filters.priorities.join(','))
  if (filters.labelIds.length > 0) params.set('labels', filters.labelIds.join(','))
  if (filters.assignee) params.set('assignee', filters.assignee)
  if (filters.due !== 'any') params.set('due', filters.due)
  if (filters.sort !== 'manual') params.set('sort', filters.sort)
  return params
}

/** Drops labels and assignees that no longer exist on the board. */
export function sanitizeFilters(
  filters: FilterState,
  labels: Label[],
  members: Member[],
): FilterState {
  const assigneeOk =
    filters.assignee === '' ||
    filters.assignee === UNASSIGNED ||
    members.some((member) => member.id === filters.assignee)

  return {
    ...filters,
    labelIds: filters.labelIds.filter((id) => labels.some((label) => label.id === id)),
    assignee: assigneeOk ? filters.assignee : '',
  }
}

/** True when anything changes what the board shows (a filter or a non-manual sort). */
export function isViewActive(filters: FilterState): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.priorities.length > 0 ||
    filters.labelIds.length > 0 ||
    filters.assignee !== '' ||
    filters.due !== 'any' ||
    filters.sort !== 'manual'
  )
}

/** How many of the collapsible filters are set. The search box is not counted: it is always visible. */
export function countActiveFilters(filters: FilterState): number {
  return [
    filters.priorities.length > 0,
    filters.labelIds.length > 0,
    filters.assignee !== '',
    filters.due !== 'any',
    filters.sort !== 'manual',
  ].filter(Boolean).length
}


// ---------- Matching ----------

export interface MatchContext {
  /** True when the task sits in a "done" column. */
  isDone: boolean
  /** yyyy-MM-dd */
  today: string
  /** yyyy-MM-dd, the last day of the "next 7 days" window. */
  weekEnd: string
}

function matchesDue(
  dueDate: string | null,
  filter: DueFilter,
  { isDone, today, weekEnd }: MatchContext,
): boolean {
  // Dates are yyyy-MM-dd strings, so string comparison is correct.
  switch (filter) {
    case 'any':
      return true
    case 'none':
      return dueDate === null
    case 'overdue':
      return !isDone && dueDate !== null && dueDate < today
    case 'today':
      return !isDone && dueDate === today
    case 'week':
      return !isDone && dueDate !== null && dueDate >= today && dueDate <= weekEnd
  }
}

function matchesQuery(task: Task, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true

  const haystack = [
    task.title,
    task.description,
    ...task.checklist.map((item) => item.text),
  ]
    .join('\n')
    .toLowerCase()

  return words.every((word) => haystack.includes(word))
}

export function matchesFilters(
  task: Task,
  filters: FilterState,
  context: MatchContext,
): boolean {
  if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority)) {
    return false
  }
  if (
    filters.labelIds.length > 0 &&
    !filters.labelIds.some((id) => task.labelIds.includes(id))
  ) {
    return false
  }
  if (filters.assignee === UNASSIGNED) {
    if (task.assigneeId !== null) return false
  } else if (filters.assignee && task.assigneeId !== filters.assignee) {
    return false
  }
  if (!matchesDue(task.dueDate, filters.due, context)) return false
  return matchesQuery(task, filters.query)
}

// ---------- Sorting ----------

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

function compareTasks(a: Task, b: Task, sort: SortKey): number {
  if (sort === 'priority') {
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  }
  if (sort === 'due') {
    if (a.dueDate === b.dueDate) return 0
    if (a.dueDate === null) return 1 // tasks without a date go last
    if (b.dueDate === null) return -1
    return a.dueDate < b.dueDate ? -1 : 1
  }
  return 0
}

// ---------- Putting it together ----------

/**
 * The task ids of one column that pass the filters, sorted if requested.
 * Array.sort is stable, so ties keep their manual order.
 */
export function getVisibleTaskIds(
  taskIds: string[],
  tasks: Record<string, Task>,
  filters: FilterState,
  isDone: boolean,
  today: string,
): string[] {
  const context: MatchContext = { isDone, today, weekEnd: addDaysISO(today, 7) }

  const visible = taskIds.filter((id) => {
    const task = tasks[id]
    return !!task && matchesFilters(task, filters, context)
  })

  if (filters.sort === 'manual') return visible
  return visible.sort((a, b) => compareTasks(tasks[a], tasks[b], filters.sort))
}

export interface FilteredLayout {
  /** columnId → visible task ids, or null when no filter or sort is applied. */
  visible: Layout | null
  shown: number
  total: number
}

export function computeFilteredLayout(
  board: Board,
  columns: Record<string, Column>,
  tasks: Record<string, Task>,
  filters: FilterState,
  today: string,
): FilteredLayout {
  if (!isViewActive(filters)) return { visible: null, shown: 0, total: 0 }

  const visible: Layout = {}
  let shown = 0
  let total = 0

  for (const columnId of board.columnIds) {
    const column = columns[columnId]
    if (!column) continue
    const ids = getVisibleTaskIds(column.taskIds, tasks, filters, column.isDone, today)
    visible[columnId] = ids
    shown += ids.length
    total += column.taskIds.length
  }

  return { visible, shown, total }
}