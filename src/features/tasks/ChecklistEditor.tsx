import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { controlStyles } from '@/components/ui/field-utils'
import { createId } from '@/lib/id'
import { cn } from '@/lib/utils'
import type { ChecklistItem } from '@/types'

interface ChecklistEditorProps {
  value: ChecklistItem[]
  onChange: (next: ChecklistItem[]) => void
}

export function ChecklistEditor({ value, onChange }: ChecklistEditorProps) {
  const [draft, setDraft] = useState('')
  const doneCount = value.filter((item) => item.done).length
  const percent = value.length === 0 ? 0 : Math.round((doneCount / value.length) * 100)

  function add() {
    const text = draft.trim()
    if (!text) return
    onChange([...value, { id: createId(), text, done: false }])
    setDraft('')
  }

  function patch(id: string, change: Partial<ChecklistItem>) {
    onChange(value.map((item) => (item.id === id ? { ...item, ...change } : item)))
  }

  function remove(id: string) {
    onChange(value.filter((item) => item.id !== id))
  }

  return (
    <fieldset>
      <legend className="mb-1.5 flex w-full items-center justify-between text-sm font-medium">
        <span>Checklist</span>
        {value.length > 0 && (
          <span className="text-xs font-normal tabular-nums text-muted-foreground">
            {doneCount}/{value.length}
          </span>
        )}
      </legend>

      {value.length > 0 && (
        <div
          role="progressbar"
          aria-label="Checklist progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mb-2 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-success transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      <ul className="space-y-1">
        {value.map((item, index) => (
          <li key={item.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={item.done}
              onChange={(event) => patch(item.id, { done: event.target.checked })}
              aria-label={`Mark item ${index + 1} done`}
              className="size-4 coarse:size-5 shrink-0 accent-primary"
            />
            <input
              value={item.text}
              maxLength={120}
              onChange={(event) => patch(item.id, { text: event.target.value })}
              onKeyDown={(event) => {
                // Enter must not submit the whole form from here.
                if (event.key === 'Enter') event.preventDefault()
              }}
              aria-label={`Checklist item ${index + 1}`}
              className={cn(
                'min-w-0 flex-1 rounded-md bg-transparent px-1.5 py-1 text-sm coarse:py-2 coarse:text-base transition-colors hover:bg-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ring/20',
                item.done && 'text-muted-foreground line-through',
              )}
            />
            <Button
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              aria-label={`Remove item ${index + 1}`}
              onClick={() => remove(item.id)}
            >
              <X className="size-3.5" />
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex gap-2">
        <input
          value={draft}
          maxLength={120}
          placeholder="Add an item and press Enter"
          autoComplete="off"
          aria-label="Add checklist item"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add()
            }
          }}
          className={cn(controlStyles, 'h-9')}
        />
        <Button variant="secondary" onClick={add} aria-label="Add item">
          <Plus className="size-4" aria-hidden />
        </Button>
      </div>
    </fieldset>
  )
}