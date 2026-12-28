import type { Board, Column, EntityState, Task } from '@/types'

/*
 * The store never mutates objects, so these hold plain references:
 * capturing is O(size of what's being deleted) and needs no cloning.
 */

export interface TaskSnapshot {
  task: Task
  /** Position in its column when it was deleted. */
  index: number
}

export interface ColumnSnapshot {
  column: Column
  tasks: Task[]
  /** Position in the board's column order when it was deleted. */
  index: number
}

export interface BoardSnapshot {
  board: Board
  columns: Column[]
  tasks: Task[]
}

export function captureTask(
  state: EntityState,
  taskId: string,
): TaskSnapshot | null {
  const task = state.tasks[taskId]
  const column = task ? state.columns[task.columnId] : undefined
  if (!task || !column) return null
  return { task, index: column.taskIds.indexOf(taskId) }
}

export function captureColumn(
  state: EntityState,
  columnId: string,
): ColumnSnapshot | null {
  const column = state.columns[columnId]
  const board = column ? state.boards[column.boardId] : undefined
  if (!column || !board) return null
  return {
    column,
    // flatMap with `?? []` skips ids that no longer resolve.
    tasks: column.taskIds.flatMap((id) => state.tasks[id] ?? []),
    index: board.columnIds.indexOf(columnId),
  }
}

export function captureBoard(
  state: EntityState,
  boardId: string,
): BoardSnapshot | null {
  const board = state.boards[boardId]
  if (!board) return null
  const columns = board.columnIds.flatMap((id) => state.columns[id] ?? [])
  const tasks = columns.flatMap((column) =>
    column.taskIds.flatMap((id) => state.tasks[id] ?? []),
  )
  return { board, columns, tasks }
}