import { format, parseISO } from 'date-fns'
import { todayISO } from '@/lib/date'

export type DueState = 'overdue' | 'today' | 'upcoming' | 'completed'

/**
 * Dates are yyyy-MM-dd strings, so string comparison is correct.
 * `today` is a parameter (defaulting to now) so the function is easy to test.
 */
export function getDueState(
  dueDate: string,
  completed: boolean,
  today: string = todayISO(),
): DueState {
  if (completed) return 'completed'
  if (dueDate < today) return 'overdue'
  if (dueDate === today) return 'today'
  return 'upcoming'
}

export function formatDueDate(dueDate: string): string {
  return format(parseISO(dueDate), 'MMM d')
}