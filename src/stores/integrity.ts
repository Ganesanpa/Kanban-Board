import type { Board, Column, EntityState, Task } from '@/types'

/**
 * Removes references a task can't resolve (unknown assignee or labels).
 * Returns the same object when nothing needs cleaning.
 */
export function cleanTaskRefs(task: Task, board: Board): Task {
  const assigneeOk =
    task.assigneeId === null ||
    board.members.some((member) => member.id === task.assigneeId)
  const labelIds = task.labelIds.filter((id) =>
    board.labels.some((label) => label.id === id),
  )

  if (assigneeOk && labelIds.length === task.labelIds.length) return task
  return { ...task, assigneeId: assigneeOk ? task.assigneeId : null, labelIds }
}

/** Human-readable list of everything wrong with the state. Empty means healthy. */
export function findIntegrityIssues({
  boards,
  columns,
  tasks,
}: EntityState): string[] {
  const issues: string[] = []
  const columnOwner = new Map<string, string>() // columnId → boardId that lists it
  const taskOwner = new Map<string, string>() // taskId → columnId that lists it

  for (const board of Object.values(boards)) {
    for (const columnId of board.columnIds) {
      const column = columns[columnId]
      if (!column) {
        issues.push(`Board ${board.id} lists missing column ${columnId}`)
        continue
      }
      if (column.boardId !== board.id) {
        issues.push(`Column ${columnId} belongs to a different board`)
      }
      if (columnOwner.has(columnId)) {
        issues.push(`Column ${columnId} is listed more than once`)
      }
      columnOwner.set(columnId, board.id)
    }
  }

  for (const column of Object.values(columns)) {
    if (!columnOwner.has(column.id)) {
      issues.push(`Column ${column.id} is not listed by any board`)
    }
    for (const taskId of column.taskIds) {
      const task = tasks[taskId]
      if (!task) {
        issues.push(`Column ${column.id} lists missing task ${taskId}`)
        continue
      }
      if (task.columnId !== column.id) {
        issues.push(
          `Task ${taskId} has columnId ${task.columnId} but is listed in column ${column.id}`,
        )
      }
      if (task.boardId !== column.boardId) {
        issues.push(`Task ${taskId} and its column are on different boards`)
      }
      if (taskOwner.has(taskId)) {
        issues.push(`Task ${taskId} is listed more than once`)
      }
      taskOwner.set(taskId, column.id)
    }
  }

  for (const task of Object.values(tasks)) {
    if (!taskOwner.has(task.id)) {
      issues.push(`Task ${task.id} is not in any column`)
    }
    const board = boards[task.boardId]
    if (!board) {
      issues.push(`Task ${task.id} belongs to a board that does not exist`)
      continue
    }
    if (task.assigneeId && !board.members.some((m) => m.id === task.assigneeId)) {
      issues.push(`Task ${task.id} is assigned to an unknown member`)
    }
    for (const labelId of task.labelIds) {
      if (!board.labels.some((l) => l.id === labelId)) {
        issues.push(`Task ${task.id} uses unknown label ${labelId}`)
      }
    }
  }

  return issues
}

/**
 * Mark-and-sweep repair. Boards are the roots: whatever is reachable from them
 * is kept (and fixed up), and everything else is dropped.
 * Returns the same object when the state is already healthy.
 */
export function repairState(state: EntityState): EntityState {
  if (findIntegrityIssues(state).length === 0) return state

  const boards: Record<string, Board> = {}
  const columns: Record<string, Column> = {}
  const tasks: Record<string, Task> = {}

  for (const board of Object.values(state.boards)) {
    const columnIds: string[] = []

    for (const columnId of board.columnIds) {
      const column = state.columns[columnId]
      if (!column || column.boardId !== board.id || columns[columnId]) continue

      const taskIds: string[] = []
      for (const taskId of column.taskIds) {
        const task = state.tasks[taskId]
        if (!task || task.boardId !== board.id || tasks[taskId]) continue
        tasks[taskId] = { ...cleanTaskRefs(task, board), columnId: column.id }
        taskIds.push(taskId)
      }

      columns[columnId] = { ...column, taskIds }
      columnIds.push(columnId)
    }

    boards[board.id] = { ...board, columnIds }
  }

  return { boards, columns, tasks }
}