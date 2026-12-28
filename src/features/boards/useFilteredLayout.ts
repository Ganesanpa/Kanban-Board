import { useMemo } from 'react'
import { todayISO } from '@/lib/date'
import { useBoardStore } from '@/stores/boardStore'
import type { Board, Column, Task } from '@/types'
import {
  computeFilteredLayout,
  isViewActive,
  type FilteredLayout,
  type FilterState,
} from './filters'

// Stable references: selecting these instead of the real records means an
// unfiltered board never re-renders because a task changed.
const NO_COLUMNS: Record<string, Column> = {}
const NO_TASKS: Record<string, Task> = {}

export function useFilteredLayout(
  board: Board,
  filters: FilterState,
): FilteredLayout {
  const active = isViewActive(filters)
  const columns = useBoardStore((s) => (active ? s.columns : NO_COLUMNS))
  const tasks = useBoardStore((s) => (active ? s.tasks : NO_TASKS))

  return useMemo(
    () => computeFilteredLayout(board, columns, tasks, filters, todayISO()),
    [board, columns, tasks, filters],
  )
}