import { memo, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Circle, CircleCheck, MoreHorizontal, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { EditableTitle } from '@/components/ui/EditableTitle'
import { SortableTask } from '@/features/tasks/SortableTask'
import { deleteColumnWithUndo } from '@/services/undoableDeletes'
import { useBoardStore } from '@/stores/boardStore'
import type { Label, Member } from '@/types'
import { AddTaskForm } from './AddTaskForm'

interface BoardColumnProps {
  columnId: string
  labels: Label[]
  members: Member[]
  /**
   * The order to display instead of the stored one: the live preview while
   * dragging, or the filtered and sorted list. Falls back to the stored order.
   */
  taskIds?: string[]
  /** True while a filter or sort is applied: dragging is paused and counts read "shown/total". */
  filtered?: boolean
}

export const BoardColumn = memo(function BoardColumn({
  columnId,
  labels,
  members,
  taskIds: displayedTaskIds,
  filtered = false,
}: BoardColumnProps) {
  const column = useBoardStore((s) => s.columns[columnId])
  const renameColumn = useBoardStore((s) => s.renameColumn)
  const toggleColumnDone = useBoardStore((s) => s.toggleColumnDone)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // The whole column is a drop target, so empty columns accept cards too.
  // Hooks must run before the early return below.
  const { setNodeRef } = useDroppable({ id: columnId })

  if (!column) return null

  const taskIds = displayedTaskIds ?? column.taskIds
  const taskCount = taskIds.length
  const totalCount = column.taskIds.length
  // When filtered, taskCount is only what's visible, but deleting removes everything.
  const deleteCount = filtered ? totalCount : taskCount

  return (
    <section
      ref={setNodeRef}
      aria-label={column.title}
            className="flex max-h-full w-[85vw] max-w-80 shrink-0 snap-start flex-col rounded-xl border border-border bg-muted/50 sm:w-72"
    >
      <header className="flex items-center gap-1.5 px-3 pb-2 pt-3">
        <h2 className="min-w-0 flex-1 text-sm font-semibold">
          <EditableTitle
            value={column.title}
            inputLabel="Rename column"
            onSave={(title) => renameColumn(column.id, title)}
          />
        </h2>

        {column.isDone && (
          <span title="Tasks in this column count as completed">
            <CircleCheck className="size-4 text-success" aria-hidden />
            <span className="sr-only">Done column</span>
          </span>
        )}

        <span className="rounded-full bg-surface px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
          {filtered ? (
            <>
              {taskCount}
              <span aria-hidden>/</span>
              <span className="sr-only"> of </span>
              {totalCount}
            </>
          ) : (
            taskCount
          )}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label={`Column options for ${column.title}`}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => toggleColumnDone(column.id)}>
              {column.isDone ? (
                <Circle className="size-4" aria-hidden />
              ) : (
                <CircleCheck className="size-4" aria-hidden />
              )}
              {column.isDone ? 'Unmark as done column' : 'Mark as done column'}
            </DropdownMenuItem>
            <DropdownMenuItem
              destructive
              onSelect={() => setConfirmOpen(true)}
            >
              <Trash2 className="size-4" aria-hidden /> Delete column
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-1 pt-1">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {taskCount === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              {filtered && totalCount > 0 ? 'No matching tasks' : 'No tasks yet'}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {taskIds.map((taskId) => (
                <SortableTask
                  key={taskId}
                  taskId={taskId}
                  labels={labels}
                  members={members}
                  isDone={column.isDone}
                  disabled={filtered}
                />
              ))}
            </ul>
          )}
        </SortableContext>
      </div>

      <div className="p-2">
        <AddTaskForm columnId={column.id} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete column?"
        description={`This permanently deletes “${column.title}” and its ${deleteCount} ${deleteCount === 1 ? 'task' : 'tasks'}.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => deleteColumnWithUndo(column.id)}
      />
    </section>
  )
})