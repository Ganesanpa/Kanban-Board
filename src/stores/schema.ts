import { isValid, parseISO } from 'date-fns'
import { z } from 'zod'
import type { EntityState } from '@/types'

/*
 * Runtime validation for data read from storage. These mirror the interfaces in
 * `@/types`. The dates are checked with the same parser the UI renders them with,
 * so a bad date can never reach `format()` or `formatDistanceToNow()` and throw.
 */

const validDate = (value: string) => isValid(parseISO(value))
const timestamp = z.string().refine(validDate, 'Invalid date')
const dueDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(validDate, 'Invalid date')

const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
})

const labelSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
})

const checklistItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  done: z.boolean(),
})

export const taskSchema = z.object({
  id: z.string(),
  boardId: z.string(),
  columnId: z.string(),
  title: z.string(),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  labelIds: z.array(z.string()),
  assigneeId: z.string().nullable(),
  dueDate: dueDate.nullable(),
  checklist: z.array(checklistItemSchema),
  createdAt: timestamp,
  updatedAt: timestamp,
})

export const columnSchema = z.object({
  id: z.string(),
  boardId: z.string(),
  title: z.string(),
  taskIds: z.array(z.string()),
  isDone: z.boolean(),
})

export const boardSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  color: z.string(),
  columnIds: z.array(z.string()),
  members: z.array(memberSchema),
  labels: z.array(labelSchema),
  createdAt: timestamp,
  updatedAt: timestamp,
})

/** The part of a Zod schema we use. Keeps the helper below free of Zod generics. */
interface Parser<T> {
  safeParse: (
    value: unknown,
  ) => { success: true; data: T } | { success: false }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Keeps every entry that passes the schema and drops the rest. */
function parseRecord<T extends { id: string }>(
  raw: unknown,
  schema: Parser<T>,
): Record<string, T> {
  const result: Record<string, T> = {}
  if (!isRecord(raw)) return result

  for (const [key, value] of Object.entries(raw)) {
    const parsed = schema.safeParse(value)
    // The key must match the entity's own id, or lookups by id would break.
    if (parsed.success && parsed.data.id === key) result[key] = parsed.data
  }
  return result
}

/**
 * Turns anything (null, a string, half-broken JSON) into a well-shaped EntityState.
 * It checks each entity on its own. Relationships between entities are checked
 * afterwards by `repairState`.
 */
export function parseEntityState(raw: unknown): EntityState {
  const source: Record<string, unknown> = isRecord(raw) ? raw : {}
  return {
    boards: parseRecord(source.boards, boardSchema),
    columns: parseRecord(source.columns, columnSchema),
    tasks: parseRecord(source.tasks, taskSchema),
  }
}