import { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/uiStore'
import type { Label, Member } from '@/types'
import { TaskCard } from './TaskCard'

interface SortableTaskProps {
  taskId: string
  labels: Label[]
  members: Member[]
  isDone: boolean
  /** Pauses dragging (used while a filter or sort is applied). The card stays clickable. */
  disabled?: boolean
}

/** Makes a TaskCard draggable, sortable and clickable. All interaction wiring lives here. */
export const SortableTask = memo(function SortableTask({
  taskId,
  labels,
  members,
  isDone,
  disabled = false,
}: SortableTaskProps) {
  const openTask = useUiStore((s) => s.openTask)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: taskId,
      disabled,
      attributes: {
        role: 'listitem',
        roleDescription: disabled ? 'task' : 'sortable task',
      },
    })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
                'touch-manipulation select-none rounded-lg [-webkit-touch-callout:none]',
        disabled ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing',
        isDragging && 'opacity-40',
      )}
      {...attributes}
      {...listeners}
      // A paused card is still a normal, usable item. Don't announce it as
      // disabled, and don't point at the "press space to pick up" instructions.
      aria-disabled={undefined}
      aria-describedby={disabled ? undefined : attributes['aria-describedby']}
      // These come after the spreads on purpose. A click only fires if the
      // pointer never moved 6px, so a drag never opens the modal.
      onClick={() => openTask(taskId)}
      onKeyDown={(event) => {
        // `listeners` is undefined while disabled; otherwise keep the keyboard sensor (Space).
        listeners?.onKeyDown?.(event)
        if (event.key === 'Enter' && event.target === event.currentTarget) {
          openTask(taskId)
        }
      }}
    >
      <TaskCard
        taskId={taskId}
        labels={labels}
        members={members}
        isDone={isDone}
      />
    </li>
  )
})