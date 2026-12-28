
import { addDays, format, parseISO } from 'date-fns'

const DATE_FORMAT = 'yyyy-MM-dd'

/** Today's date as yyyy-MM-dd in the user's local timezone. */
export function todayISO(): string {
  return format(new Date(), DATE_FORMAT)
}

/** Adds days to a yyyy-MM-dd date and returns yyyy-MM-dd. */
export function addDaysISO(date: string, days: number): string {
  return format(addDays(parseISO(date), days), DATE_FORMAT)
}
