export type Priority = 'low' | 'medium' | 'high'

export interface Member {
  id: string
  name: string
  /** Tailwind-friendly hex color used for the avatar background */
  color: string
}

export interface Label {
  id: string
  name: string
  color: string
}

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
}

export interface Task {
  id: string
  boardId: string
  columnId: string
  title: string
  description: string
  priority: Priority
  labelIds: string[]
  assigneeId: string | null
  /** ISO date string (yyyy-MM-dd) or null */
  dueDate: string | null
  checklist: ChecklistItem[]
  createdAt: string
  updatedAt: string
}

export interface Column {
  id: string
  boardId: string
  title: string
  /** Ordered list of task IDs. The order here is the visual order. */
  taskIds: string[]
  /** Tasks in a "done" column count as completed. */
  isDone: boolean
}

export interface Board {
  id: string
  title: string
  description: string
  color: string
  /** Ordered list of column IDs. */
  columnIds: string[]
  members: Member[]
  labels: Label[]
  createdAt: string
  updatedAt: string
}

/** The normalized data held by the board store. */
export interface EntityState {
  boards: Record<string, Board>
  columns: Record<string, Column>
  tasks: Record<string, Task>
}