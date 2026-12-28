import { cn } from '@/lib/utils'
import type { Label } from '@/types'
import { labelChipStyle } from './labelStyle'
interface LabelPickerProps {
  labels: Label[]
  value: string[]
  onChange: (next: string[]) => void
}

export function LabelPicker({ labels, value, onChange }: LabelPickerProps) {
  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
  }

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Labels</legend>
      {labels.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No labels yet. Add some from “Members &amp; labels” on the board.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {labels.map((label) => {
            const selected = value.includes(label.id)
            return (
              <button
                key={label.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggle(label.id)}
                             style={
                selected
                  ? { ...labelChipStyle(label.color), borderColor: label.color }
                  : undefined
              }
                className={cn(
                  'rounded-full border px-3 py-1 coarse:py-2 text-xs font-medium transition-colors',
                  !selected &&
                    'border-border text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {label.name}
              </button>
            )
          })}
        </div>
      )}
    </fieldset>
  )
}