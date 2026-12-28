import type { Board, Column, Task } from '@/types'

export interface BoardProgress {
  total: number
  done: number
  /** 0-100, rounded */
  percent: number
}

/** Count tasks in a board. Tasks in "done" columns are completed. */
export function getBoardProgress(
  board: Board,
  columns: Record<string, Column>,
): BoardProgress {
  let total = 0
  let done = 0

  for (const columnId of board.columnIds) {
    const column = columns[columnId]
    if (!column) continue
    total += column.taskIds.length
    if (column.isDone) done += column.taskIds.length
  }

  return {
    total,
    done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

export interface DashboardStats {
  boards: number
  total: number
  completed: number
  pending: number
  overdue: number
}

/**
 * @param today yyyy-MM-dd. Passed in (not read inside) so the function stays pure and testable.
 */
export function computeDashboardStats(
  boards: Record<string, Board>,
  columns: Record<string, Column>,
  tasks: Record<string, Task>,
  today: string,
): DashboardStats {
  const doneColumnIds = new Set(
    Object.values(columns)
      .filter((column) => column.isDone)
      .map((column) => column.id),
  )

  const taskList = Object.values(tasks)
  let completed = 0
  let overdue = 0

  for (const task of taskList) {
    if (doneColumnIds.has(task.columnId)) {
      completed++
    } else if (task.dueDate && task.dueDate < today) {
      overdue++
    }
  }

  return {
    boards: Object.keys(boards).length,
    total: taskList.length,
    completed,
    pending: taskList.length - completed,
    overdue,
  }
}