import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deleteTaskWithUndo } from '@/services/undoableDeletes'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'
import { TaskForm } from './TaskForm'
import { TASK_FORM_ID } from './taskForm1'

/** Rendered once on the board page; opened from any card via uiStore. */
export function TaskModal() {
  const activeTaskId = useUiStore((s) => s.activeTaskId)
  const closeTask = useUiStore((s) => s.closeTask)
 
  const [confirmOpen, setConfirmOpen] = useState(false)

  // Remember the last opened task so the content stays visible while the
  // close animation plays (activeTaskId is already null by then).
  const [shownId, setShownId] = useState<string | null>(null)
  if (activeTaskId && activeTaskId !== shownId) setShownId(activeTaskId)

  const task = useBoardStore((s) => (shownId ? s.tasks[shownId] : undefined))
  const board = useBoardStore((s) => (task ? s.boards[task.boardId] : undefined))

  const open = activeTaskId !== null && !!task && !!board

  return (
    <>
      <Modal         fullScreenOnMobile
        open={open}
        onOpenChange={(next) => {
          if (!next) closeTask()
        }}
        title="Edit task"
        description="Update details, checklist and assignment."
        size="lg"
        footer={
          <>
            <Button
              variant="ghost"
              className="mr-auto text-danger hover:text-danger"
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2 className="size-4" aria-hidden /> Delete
            </Button>
            <Button variant="secondary" onClick={closeTask}>
              Cancel
            </Button>
            <Button type="submit" form={TASK_FORM_ID}>
              Save changes
            </Button>
          </>
        }
      >
        {task && board && <TaskForm key={task.id} task={task} board={board} />}
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete task?"
        description={`This permanently deletes “${task?.title ?? ''}”.`}
        confirmLabel="Delete"
        destructive
            onConfirm={() => {
       if (!task) return
       deleteTaskWithUndo(task.id)
       closeTask()
     }}
      />
    </>
  )
}