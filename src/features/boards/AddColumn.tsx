import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { controlStyles } from '@/components/ui/field-utils'
import { cn } from '@/lib/utils'
import { useBoardStore } from '@/stores/boardStore'

export function AddColumn({ boardId }: { boardId: string }) {
  const addColumn = useBoardStore((s) => s.addColumn)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')

  function close() {
    setOpen(false)
    setTitle('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    addColumn(boardId, trimmed)
    close()
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-[85vw] max-w-80 shrink-0 snap-start sm:w-72 items-center justify-center gap-2 rounded-xl border border-dashed border-border text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted/50 hover:text-foreground"
      >
        <Plus className="size-4" aria-hidden /> Add column
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-[85vw] max-w-80 shrink-0 snap-start sm:w-72 space-y-2 rounded-xl border border-border bg-muted/50 p-3"
    >
      <input
        autoFocus
        value={title}
        maxLength={40}
        aria-label="Column name"
        placeholder="Column name"
        autoComplete="off"
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close()
        }}
        className={cn(controlStyles, 'h-9')}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Add column
        </Button>
        <Button size="sm" variant="ghost" onClick={close}>
          Cancel
        </Button>
      </div>
    </form>
  )
}