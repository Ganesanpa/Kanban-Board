import { memo } from 'react'
import { CalendarDays, Flag, ListChecks } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'
import { useBoardStore } from '@/stores/boardStore'
import type { Label, Member } from '@/types'
import { formatDueDate, getDueState, type DueState } from './due'
import { PRIORITY_CONFIG } from './priority'
import { labelChipStyle } from './labelStyle'
const dueStyles: Record<DueState, string> = {
  overdue: 'bg-danger/10 text-danger',
  today: 'bg-warning/10 text-warning',
  upcoming: 'bg-muted text-muted-foreground',
  completed: 'bg-muted text-muted-foreground',
}

interface TaskCardProps {
  taskId: string
  labels: Label[]
  members: Member[]
  /** True when the task sits in a "done" column. */
  isDone: boolean
}

/**
 * Selects only its own task, and is wrapped in memo, so editing one task
 * re-renders just this card.
 */
export const TaskCard = memo(function TaskCard({
  taskId,
  labels,
  members,
  isDone,
}: TaskCardProps) {
  const task = useBoardStore((s) => s.tasks[taskId])
  if (!task) return null

  const taskLabels = labels.filter((label) => task.labelIds.includes(label.id))
  const assignee = members.find((member) => member.id === task.assigneeId)
  const checklistDone = task.checklist.filter((item) => item.done).length
  const due = task.dueDate ? getDueState(task.dueDate, isDone) : null
  const priority = PRIORITY_CONFIG[task.priority]

  return (
    <article className="rounded-lg border border-border bg-surface p-3 shadow-card transition-colors hover:border-primary/40">
      {taskLabels.length > 0 && (
        <ul aria-label="Labels" className="mb-2 flex flex-wrap gap-1">
          {taskLabels.map((label) => (
            <li
              key={label.id}
              style={labelChipStyle(label.color)}
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
            >
              {label.name}
            </li>
          ))}
        </ul>
      )}

      <h3 className="break-words text-sm font-medium leading-snug">
        {task.title}
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium',
            priority.className,
          )}
        >
          <Flag className="size-3" aria-hidden />
          {priority.label}
          <span className="sr-only"> priority</span>
        </span>

        {task.dueDate && due && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5',
              dueStyles[due],
            )}
          >
            <CalendarDays className="size-3" aria-hidden />
            {formatDueDate(task.dueDate)}
            {due === 'overdue' && <span className="sr-only"> (overdue)</span>}
          </span>
        )}

        {task.checklist.length > 0 && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <ListChecks className="size-3" aria-hidden />
            {checklistDone}/{task.checklist.length}
          </span>
        )}

        {assignee && (
          <span className="ml-auto">
            <Avatar member={assignee} />
          </span>
        )}
      </div>
    </article>
  )
})