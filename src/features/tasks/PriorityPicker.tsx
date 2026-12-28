import type { UseFormRegisterReturn } from 'react-hook-form'
import { cn } from '@/lib/utils'
import type { Priority } from '@/types'
import { PRIORITY_CONFIG } from './priority'

const ORDER: Priority[] = ['low', 'medium', 'high']

/** Native radio inputs: arrow keys and screen readers work with no extra code. */
export function PriorityPicker({
  registration,
}: {
  registration: UseFormRegisterReturn
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Priority</legend>
      <div className="grid grid-cols-3 gap-2">
        {ORDER.map((priority) => (
          <label key={priority} className="cursor-pointer">
            <input
              type="radio"
              value={priority}
              className="peer sr-only"
              {...registration}
            />
            <span
              className={cn(
                'flex h-9 items-center coarse:h-11 justify-center rounded-lg border border-border bg-surface text-sm font-medium text-muted-foreground transition-colors',
                'hover:bg-muted peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-ring',
              )}
            >
              {PRIORITY_CONFIG[priority].label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}