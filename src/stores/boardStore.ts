import { create } from 'zustand'
import type { Board, Column, Label, Member, Task } from '@/types'
import { createId } from '@/lib/id'
import { omitKeys } from '@/lib/object'

import { insertAt } from '@/lib/array'
import { cleanTaskRefs } from './integrity'
import type { BoardSnapshot, ColumnSnapshot, TaskSnapshot } from './snapshots'

import { persist } from 'zustand/middleware'
import { persistOptions } from './persistence'


interface BoardState {
  boards: Record<string, Board>
  columns: Record<string, Column>
  tasks: Record<string, Task>
}

interface CreateBoardInput {
  title: string
  description?: string
  color?: string
}

type BoardPatch = Partial<Pick<Board, 'title' | 'description' | 'color'>>
export type TaskPatch = Partial<
  Pick<
    Task,
    | 'title'
    | 'description'
    | 'priority'
    | 'labelIds'
    | 'assigneeId'
    | 'dueDate'
    | 'checklist'
  >
>
interface BoardActions {
  /** Creates a board with default columns and returns its ID. */
  createBoard: (input: CreateBoardInput) => string
  updateBoard: (boardId: string, patch: BoardPatch) => void
  deleteBoard: (boardId: string) => void
  addColumn: (boardId: string, title: string, isDone?: boolean) => void
  renameColumn: (columnId: string, title: string) => void
  /** Tasks in a "done" column count as completed. */
  toggleColumnDone: (columnId: string) => void
  deleteColumn: (columnId: string) => void
  /** Appends a task to the end of a column. Returns its ID, or null if the input is invalid. */
  addTask: (columnId: string, title: string) => string | null
  deleteTask: (taskId: string) => void
  moveTask: (taskId: string, toColumnId: string, toIndex: number) => void
    /** Updates task fields. A blank title is rejected (the task keeps its old one). */
  updateTask: (taskId: string, patch: TaskPatch) => void
  addMember: (boardId: string, name: string) => void
  /** Also unassigns the member from every task on the board. */
  removeMember: (boardId: string, memberId: string) => void
  addLabel: (boardId: string, name: string, color: string) => void
  /** Also removes the label from every task on the board. */
  removeLabel: (boardId: string, labelId: string) => void

  /** Re-inserts a deleted task. Returns false if its column is gone or it already exists. */
  restoreTask: (snapshot: TaskSnapshot) => boolean
  /** Re-inserts a deleted column with its tasks. Returns false if its board is gone or it already exists. */
  restoreColumn: (snapshot: ColumnSnapshot) => boolean
  /** Re-inserts a deleted board with its columns and tasks. Returns false if it already exists. */
  restoreBoard: (snapshot: BoardSnapshot) => boolean
}

export type BoardStore = BoardState & BoardActions

const DEFAULT_COLOR = '#6366f1'

const DEFAULT_LABELS: Label[] = [
  { id: 'bug', name: 'Bug', color: '#ef4444' },
  { id: 'feature', name: 'Feature', color: '#3b82f6' },
  { id: 'design', name: 'Design', color: '#a855f7' },
  { id: 'docs', name: 'Docs', color: '#10b981' },
]

const DEFAULT_COLUMNS = [
  { title: 'To Do', isDone: false },
  { title: 'In Progress', isDone: false },
  { title: 'Done', isDone: true },
]

const MEMBER_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#a855f7',
  '#ec4899',
  '#14b8a6',
]

export const useBoardStore = create<BoardStore>()(persist((set, get) => ({
  boards: {},
  columns: {},
  tasks: {},

  createBoard: ({ title, description = '', color = DEFAULT_COLOR }) => {
    
   
    const boardId = createId()
    const now = new Date().toISOString()

    const newColumns: Column[] = DEFAULT_COLUMNS.map((c) => ({
      id: createId(),
      boardId,
      title: c.title,
      taskIds: [],
      isDone: c.isDone,
    }))

    const board: Board = {
      id: boardId,
       title: title.trim() || 'Untitled board',
      description,
      color,
      columnIds: newColumns.map((c) => c.id),
      members: [],
      labels: DEFAULT_LABELS,
      createdAt: now,
      updatedAt: now,
    }

    set((state) => ({
      boards: { ...state.boards, [boardId]: board },
      columns: {
        ...state.columns,
        ...Object.fromEntries(newColumns.map((c) => [c.id, c])),
      },
    }))

    return boardId
  },

   updateBoard: (boardId, patch) =>
    set((state) => {
      const board = state.boards[boardId]
      if (!board) return state

      const title = patch.title === undefined ? board.title : patch.title.trim()
      if (!title) return state

      return {
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            ...patch,
            title,
            updatedAt: new Date().toISOString(),
          },
        },
      }
    }),

  deleteBoard: (boardId) =>
    set((state) => {
      const board = state.boards[boardId]
      if (!board) return state

      const taskIds = board.columnIds.flatMap(
        (columnId) => state.columns[columnId]?.taskIds ?? [],
      )

      return {
        boards: omitKeys(state.boards, [boardId]),
        columns: omitKeys(state.columns, board.columnIds),
        tasks: omitKeys(state.tasks, taskIds),
      }
    }),

    addColumn: (boardId, title, isDone = false) =>
    set((state) => {
      const board = state.boards[boardId]
      const trimmed = title.trim()
      if (!board || !trimmed) return state

      const column: Column = {
        id: createId(),
        boardId,
        title: trimmed,
        taskIds: [],
        isDone,
      }

      return {
        columns: { ...state.columns, [column.id]: column },
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            columnIds: [...board.columnIds, column.id],
            updatedAt: new Date().toISOString(),
          },
        },
      }
    }),

  renameColumn: (columnId, title) =>
    set((state) => {
      const column = state.columns[columnId]
      const next = title.trim()
      if (!column || !next || next === column.title) return state
      return { columns: { ...state.columns, [columnId]: { ...column, title: next } } }
    }),

  toggleColumnDone: (columnId) =>
    set((state) => {
      const column = state.columns[columnId]
      if (!column) return state
      return {
        columns: {
          ...state.columns,
          [columnId]: { ...column, isDone: !column.isDone },
        },
      }
    }),

  deleteColumn: (columnId) =>
    set((state) => {
      const column = state.columns[columnId]
      if (!column) return state
      const board = state.boards[column.boardId]

      return {
        columns: omitKeys(state.columns, [columnId]),
        tasks: omitKeys(state.tasks, column.taskIds),
        boards: board
          ? {
              ...state.boards,
              [board.id]: {
                ...board,
                columnIds: board.columnIds.filter((id) => id !== columnId),
                updatedAt: new Date().toISOString(),
              },
            }
          : state.boards,
      }
    }),

  addTask: (columnId, title) => {
    const trimmed = title.trim()
    const { columns, boards } = get()
    const column = columns[columnId]
    const board = column ? boards[column.boardId] : undefined
    if (!trimmed || !column || !board) return null

    const now = new Date().toISOString()
    const task: Task = {
      id: createId(),
      boardId: board.id,
      columnId,
      title: trimmed,
      description: '',
      priority: 'medium',
      labelIds: [],
      assigneeId: null,
      dueDate: null,
      checklist: [],
      createdAt: now,
      updatedAt: now,
    }

    set((state) => ({
      tasks: { ...state.tasks, [task.id]: task },
      columns: {
        ...state.columns,
        [columnId]: { ...column, taskIds: [...column.taskIds, task.id] },
      },
      boards: { ...state.boards, [board.id]: { ...board, updatedAt: now } },
    }))

    return task.id
  },

  deleteTask: (taskId) =>
    set((state) => {
      const task = state.tasks[taskId]
      if (!task) return state
      const column = state.columns[task.columnId]
      const board = state.boards[task.boardId]

      return {
        tasks: omitKeys(state.tasks, [taskId]),
        columns: column
          ? {
              ...state.columns,
              [column.id]: {
                ...column,
                taskIds: column.taskIds.filter((id) => id !== taskId),
              },
            }
          : state.columns,
        boards: board
          ? {
              ...state.boards,
              [board.id]: { ...board, updatedAt: new Date().toISOString() },
            }
          : state.boards,
      }
    }),  moveTask: (taskId, toColumnId, toIndex) =>
    set((state) => {
      const task = state.tasks[taskId]
      const from = task ? state.columns[task.columnId] : undefined
      const to = state.columns[toColumnId]
      if (!task || !from || !to || from.boardId !== to.boardId) return state

      const board = state.boards[to.boardId]
      const now = new Date().toISOString()
      const sameColumn = from.id === to.id
      const remaining = from.taskIds.filter((id) => id !== taskId)
      const target = sameColumn ? remaining : to.taskIds
      const index = Math.min(Math.max(toIndex, 0), target.length)
      const nextTarget = [
        ...target.slice(0, index),
        taskId,
        ...target.slice(index),
      ]
      const boards = board
        ? { ...state.boards, [board.id]: { ...board, updatedAt: now } }
        : state.boards

      if (sameColumn) {
        // Dropped back where it started: change nothing, notify nobody.
        if (nextTarget.every((id, i) => id === from.taskIds[i])) return state
        return {
          columns: { ...state.columns, [to.id]: { ...to, taskIds: nextTarget } },
          boards,
        }
      }

      return {
        tasks: {
          ...state.tasks,
          [taskId]: { ...task, columnId: to.id, updatedAt: now },
        },
        columns: {
          ...state.columns,
          [from.id]: { ...from, taskIds: remaining },
          [to.id]: { ...to, taskIds: nextTarget },
        },
        boards,
      }
    }),    updateTask: (taskId, patch) =>
    set((state) => {
      const task = state.tasks[taskId]
      if (!task) return state

      const title = patch.title === undefined ? task.title : patch.title.trim()
      if (!title) return state

      const now = new Date().toISOString()
      const board = state.boards[task.boardId]
      const merged: Task = { ...task, ...patch, title, updatedAt: now }

      return {
        tasks: {
          ...state.tasks,
          // Unknown assignees and labels are dropped, so a task never points at nothing.
          [taskId]: board ? cleanTaskRefs(merged, board) : merged,
        },
        boards: board
          ? { ...state.boards, [board.id]: { ...board, updatedAt: now } }
          : state.boards,
      }
    }),

  addMember: (boardId, name) =>
    set((state) => {
      const board = state.boards[boardId]
      const trimmed = name.trim()
      if (!board || !trimmed) return state

      const member: Member = {
        id: createId(),
        name: trimmed,
        color: MEMBER_COLORS[board.members.length % MEMBER_COLORS.length],
      }

      return {
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            members: [...board.members, member],
            updatedAt: new Date().toISOString(),
          },
        },
      }
    }),

  removeMember: (boardId, memberId) =>
    set((state) => {
      const board = state.boards[boardId]
      if (!board) return state

      const tasks = { ...state.tasks }
      for (const task of Object.values(state.tasks)) {
        if (task.boardId === boardId && task.assigneeId === memberId) {
          tasks[task.id] = { ...task, assigneeId: null }
        }
      }

      return {
        tasks,
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            members: board.members.filter((m) => m.id !== memberId),
            updatedAt: new Date().toISOString(),
          },
        },
      }
    }),

  addLabel: (boardId, name, color) =>
    set((state) => {
      const board = state.boards[boardId]
      const trimmed = name.trim()
      if (!board || !trimmed) return state

      const label: Label = { id: createId(), name: trimmed, color }

      return {
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            labels: [...board.labels, label],
            updatedAt: new Date().toISOString(),
          },
        },
      }
    }),

  removeLabel: (boardId, labelId) =>
    set((state) => {
      const board = state.boards[boardId]
      if (!board) return state

      const tasks = { ...state.tasks }
      for (const task of Object.values(state.tasks)) {
        if (task.boardId === boardId && task.labelIds.includes(labelId)) {
          tasks[task.id] = {
            ...task,
            labelIds: task.labelIds.filter((id) => id !== labelId),
          }
        }
      }

      return {
        tasks,
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            labels: board.labels.filter((l) => l.id !== labelId),
            updatedAt: new Date().toISOString(),
          },
        },
      }
    }),  restoreTask: ({ task, index }) => {
    const { tasks, columns, boards } = get()
    const column = columns[task.columnId]
    if (!column || tasks[task.id]) return false

    const board = boards[column.boardId]

    set({
      // The member or label may have been removed since the delete.
      tasks: { ...tasks, [task.id]: board ? cleanTaskRefs(task, board) : task },
      columns: {
        ...columns,
        [column.id]: {
          ...column,
          taskIds: insertAt(column.taskIds, index, task.id),
        },
      },
      boards: board
        ? { ...boards, [board.id]: { ...board, updatedAt: new Date().toISOString() } }
        : boards,
    })
    return true
  },

  restoreColumn: ({ column, tasks: columnTasks, index }) => {
    const { boards, columns, tasks } = get()
    const board = boards[column.boardId]
    if (!board || columns[column.id]) return false

    set({
      tasks: {
        ...tasks,
        ...Object.fromEntries(
          columnTasks.map((t) => [t.id, cleanTaskRefs(t, board)]),
        ),
      },
      // Rebuild taskIds from the tasks we actually have.
      columns: {
        ...columns,
        [column.id]: { ...column, taskIds: columnTasks.map((t) => t.id) },
      },
      boards: {
        ...boards,
        [board.id]: {
          ...board,
          columnIds: insertAt(board.columnIds, index, column.id),
          updatedAt: new Date().toISOString(),
        },
      },
    })
    return true
  },

  restoreBoard: ({ board, columns: boardColumns, tasks: boardTasks }) => {
    const { boards, columns, tasks } = get()
    if (boards[board.id]) return false

    set({
      boards: { ...boards, [board.id]: board },
      columns: {
        ...columns,
        ...Object.fromEntries(boardColumns.map((c) => [c.id, c])),
      },
      tasks: {
        ...tasks,
        ...Object.fromEntries(boardTasks.map((t) => [t.id, t])),
      },
    })
    return true
  },

}), persistOptions))
