import { z } from 'zod'
import type { TaskPatch } from '@/stores/boardStore'
import type { Task } from '@/types'

/** Links the modal's footer submit button to the form. */
export const TASK_FORM_ID = 'task-form'

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(120, 'Keep the title under 120 characters'),
  description: z.string().max(2000, 'Keep the description under 2000 characters'),
  priority: z.enum(['low', 'medium', 'high']),
  /** yyyy-MM-dd, or '' for "no due date" (that's what <input type="date"> uses). */
  dueDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Enter a valid date'),
  /** '' means unassigned. */
  assigneeId: z.string(),
  labelIds: z.array(z.string()),
  checklist: z.array(
    z.object({
      id: z.string(),
      text: z.string().max(120, 'Keep items under 120 characters'),
      done: z.boolean(),
    }),
  ),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>

/** Store → form: nulls become empty strings, which is what inputs expect. */
export function toFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate ?? '',
    assigneeId: task.assigneeId ?? '',
    labelIds: task.labelIds,
    checklist: task.checklist,
  }
}

/** Form → store: empty strings become null, and blank checklist items are dropped. */
export function toTaskPatch(values: TaskFormValues): TaskPatch {
  return {
    title: values.title,
    description: values.description.trim(),
    priority: values.priority,
    dueDate: values.dueDate || null,
    assigneeId: values.assigneeId || null,
    labelIds: values.labelIds,
    checklist: values.checklist
      .map((item) => ({ ...item, text: item.text.trim() }))
      .filter((item) => item.text.length > 0),
  }
}