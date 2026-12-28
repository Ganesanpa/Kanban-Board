import type {
  Announcements,
  ScreenReaderInstructions,
  UniqueIdentifier,
} from '@dnd-kit/core'
import { useBoardStore } from '@/stores/boardStore'

/*
 * dnd-kit's default announcements read out raw IDs, which are UUIDs here.
 * These use real titles. They read the store on demand (getState), so they
 * need no subscription and can live at module level.
 */

function taskTitle(id: UniqueIdentifier): string {
  return useBoardStore.getState().tasks[String(id)]?.title ?? 'Untitled'
}

function targetName(id: UniqueIdentifier): string {
  const { columns, tasks } = useBoardStore.getState()
  const key = String(id)

  const direct = columns[key]
  if (direct) return `column ${direct.title}`

  const task = tasks[key]
  const parent = task ? columns[task.columnId] : undefined
  return parent ? `column ${parent.title}` : 'another position'
}

export const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    'To pick up a task, press space. Use the arrow keys to move it, space to drop it, or escape to cancel.',
}

export const announcements: Announcements = {
  onDragStart: ({ active }) => `Picked up task ${taskTitle(active.id)}.`,
  onDragOver: ({ active, over }) =>
    over
      ? `Task ${taskTitle(active.id)} is over ${targetName(over.id)}.`
      : undefined,
  onDragEnd: ({ active, over }) =>
    over
      ? `Dropped task ${taskTitle(active.id)} in ${targetName(over.id)}.`
      : `Dropped task ${taskTitle(active.id)}.`,
  onDragCancel: ({ active }) =>
    `Dragging cancelled. Task ${taskTitle(active.id)} stays where it was.`,
}