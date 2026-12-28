import { toast } from 'sonner'
import { useBoardStore } from '@/stores/boardStore'
import { captureBoard, captureColumn, captureTask } from '@/stores/snapshots'

const UNDO_DURATION_MS = 8000

function offerUndo(message: string, restore: () => boolean) {
  toast(message, {
    duration: UNDO_DURATION_MS,
    action: {
      label: 'Undo',
      onClick: () => {
        if (restore()) toast.success('Restored')
        else toast.error('Couldn’t restore it. Where it lived no longer exists.')
      },
    },
  })
}

export function deleteTaskWithUndo(taskId: string) {
  const store = useBoardStore.getState()
  const snapshot = captureTask(store, taskId)
  if (!snapshot) return

  store.deleteTask(taskId)
  offerUndo(`Deleted “${snapshot.task.title}”`, () =>
    useBoardStore.getState().restoreTask(snapshot),
  )
}

export function deleteColumnWithUndo(columnId: string) {
  const store = useBoardStore.getState()
  const snapshot = captureColumn(store, columnId)
  if (!snapshot) return

  store.deleteColumn(columnId)
  const count = snapshot.tasks.length
  const suffix = count > 0 ? ` and ${count} ${count === 1 ? 'task' : 'tasks'}` : ''
  offerUndo(`Deleted column “${snapshot.column.title}”${suffix}`, () =>
    useBoardStore.getState().restoreColumn(snapshot),
  )
}

export function deleteBoardWithUndo(boardId: string) {
  const store = useBoardStore.getState()
  const snapshot = captureBoard(store, boardId)
  if (!snapshot) return

  store.deleteBoard(boardId)
  offerUndo(`Deleted board “${snapshot.board.title}”`, () =>
    useBoardStore.getState().restoreBoard(snapshot),
  )
}