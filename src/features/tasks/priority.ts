import type { Priority } from '@/types'

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; className: string }
> = {
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
  medium: { label: 'Medium', className: 'bg-warning/10 text-warning' },
  high: { label: 'High', className: 'bg-danger/10 text-danger' },
}