import { useMemo } from 'react'
import { CalendarDays, CircleCheck, Flag, ListChecks, Search } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { PRIORITY_CONFIG } from '@/features/tasks/priority'
import { formatDueDate } from '@/features/tasks/due'
import { labelChipStyle } from '@/features/tasks/labelStyle'
import { addDaysISO, todayISO } from '@/lib/date'
import { cn } from '@/lib/utils'
import type { Member, Priority } from '@/types'

/*
 * A static, non-interactive picture of the real board, built from the same
 * tokens and helpers as the app. It reads no store and has no focusable
 * elements, so it can't be mistaken for working UI.
 */

const ASHA: Member = { id: 'a', name: 'Asha K', color: '#6366f1' }
const RAVI: Member = { id: 'r', name: 'Ravi M', color: '#10b981' }
const MEENA: Member = { id: 'm', name: 'Meena S', color: '#f59e0b' }

// The default board labels, so the preview matches what users see.
const BUG = { name: 'Bug', color: '#ef4444' }
const FEATURE = { name: 'Feature', color: '#3b82f6' }
const DESIGN = { name: 'Design', color: '#a855f7' }
const DOCS = { name: 'Docs', color: '#10b981' }

interface PreviewTask {
  title: string
  priority: Priority
  labels: { name: string; color: string }[]
  due?: { text: string; overdue?: boolean }
  checklist?: string
  assignee?: Member
  /** Drawn tilted with a shadow, like the card in the drag overlay. */
  lifted?: boolean
}

interface PreviewColumn {
  title: string
  done?: boolean
  tasks: PreviewTask[]
}

/** Dates are relative to today, so the preview never looks out of date. */
function buildColumns(): PreviewColumn[] {
  const dueIn = (days: number) => formatDueDate(addDaysISO(todayISO(), days))

  return [
    {
      title: 'To Do',
      tasks: [
        {
          title: 'Fix login redirect bug',
          priority: 'high',
          labels: [BUG],
          due: { text: dueIn(-2), overdue: true },
          assignee: RAVI,
        },
        {
          title: 'Draft release notes',
          priority: 'low',
          labels: [DOCS],
          due: { text: dueIn(9) },
        },
        {
          title: 'Plan the next roadmap',
          priority: 'medium',
          labels: [FEATURE],
          checklist: '0/3',
        },
      ],
    },
    {
      title: 'In Progress',
      tasks: [
        {
          title: 'Design onboarding flow',
          priority: 'high',
          labels: [DESIGN, FEATURE],
          due: { text: dueIn(3) },
          checklist: '2/5',
          assignee: ASHA,
          lifted: true,
        },
        {
          title: 'Add CSV export',
          priority: 'medium',
          labels: [FEATURE],
          assignee: MEENA,
        },
      ],
    },
    {
      title: 'Done',
      done: true,
      tasks: [
        {
          title: 'Write onboarding copy',
          priority: 'low',
          labels: [DOCS],
          checklist: '4/4',
          assignee: ASHA,
        },
        {
          title: 'Ship dark mode',
          priority: 'medium',
          labels: [DESIGN],
          assignee: MEENA,
        },
      ],
    },
  ]
}

function PreviewCard({
  task,
  className,
}: {
  task: PreviewTask
  className?: string
}) {
  const priority = PRIORITY_CONFIG[task.priority]

  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-surface p-3 text-left shadow-card',
        task.lifted && 'relative z-10 rotate-2 shadow-pop',
        className,
      )}
    >
      {task.labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {task.labels.map((label) => (
            <span
              key={label.name}
              style={labelChipStyle(label.color)}
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
            >
              {label.name}
            </span>
          ))}
        </div>
      )}

      <p className="text-sm font-medium leading-snug">{task.title}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium',
            priority.className,
          )}
        >
          <Flag className="size-3" aria-hidden />
          {priority.label}
        </span>

        {task.due && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5',
              task.due.overdue
                ? 'bg-danger/10 text-danger'
                : 'bg-muted text-muted-foreground',
            )}
          >
            <CalendarDays className="size-3" aria-hidden />
            {task.due.text}
          </span>
        )}

        {task.checklist && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <ListChecks className="size-3" aria-hidden />
            {task.checklist}
          </span>
        )}

        {task.assignee && (
          <span className="ml-auto">
            <Avatar member={task.assignee} />
          </span>
        )}
      </div>
    </div>
  )
}

export function BoardPreview() {
  const columns = useMemo(buildColumns, [])
  const allTasks = columns.flatMap((column) => column.tasks)
  const doneCount = columns
    .filter((column) => column.done)
    .reduce((sum, column) => sum + column.tasks.length, 0)

  return (
    <div
      role="img"
      aria-label="Preview of a Kanban board with To Do, In Progress and Done columns holding prioritized, labeled tasks"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-pop"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="size-3 shrink-0 rounded-full bg-primary" />
          <p className="truncate text-sm font-semibold tracking-tight">
            Product roadmap
          </p>
          <p className="hidden text-xs text-muted-foreground sm:block">
            {doneCount} of {allTasks.length} tasks done
          </p>
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          <div className="flex h-8 w-44 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-xs text-muted-foreground">
            <Search className="size-3.5" />
            Search tasks…
          </div>
          <div className="flex -space-x-1.5">
            {[ASHA, RAVI, MEENA].map((member) => (
              <span key={member.id} className="rounded-full ring-2 ring-surface">
                <Avatar member={member} />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 p-3 sm:grid-cols-3 sm:p-4">
        {columns.map((column) => (
          <div
            key={column.title}
            className="rounded-xl border border-border bg-muted/50"
          >
            <div className="flex items-center gap-1.5 px-3 pb-2 pt-3">
              <p className="flex-1 text-sm font-semibold">{column.title}</p>
              {column.done && <CircleCheck className="size-4 text-success" />}
              <span className="rounded-full bg-surface px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                {column.tasks.length}
              </span>
            </div>
            <div className="space-y-2 px-3 pb-3">
              {column.tasks.map((task, index) => (
                <PreviewCard
                  key={task.title}
                  task={task}
                  // Phones show one card per column to keep the preview short.
                  className={index > 0 ? 'max-sm:hidden' : undefined}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}