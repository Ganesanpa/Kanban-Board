import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'default' | 'success' | 'warning' | 'danger'

const tones: Record<Tone, string> = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
}

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
  tone?: Tone
}

export function StatCard({ label, value, icon: Icon, tone = 'default' }: StatCardProps) {
  return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 shadow-card sm:gap-4 sm:p-4">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg', tones[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}