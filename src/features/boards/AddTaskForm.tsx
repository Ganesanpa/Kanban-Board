import { useRef, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { controlStyles } from '@/components/ui/field-utils'
import { cn } from '@/lib/utils'
import { useBoardStore } from '@/stores/boardStore'

export function AddTaskForm({ columnId }: { columnId: string }) {
  const addTask = useBoardStore((s) => s.addTask)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function close() {
    setOpen(false)
    setTitle('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (addTask(columnId, title)) setTitle('')
    // Stay open and focused so several tasks can be added in a row.
    inputRef.current?.focus()
  }

  if (!open) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start"
        onClick={() => setOpen(true)}
      >
        <Plus className="size-4" aria-hidden /> Add task
      </Button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <input
        ref={inputRef}
        autoFocus
        value={title}
        maxLength={120}
        aria-label="Task title"
        placeholder="What needs to be done?"
        autoComplete="off"
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close()
        }}
        className={cn(controlStyles, 'h-9')}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Add
        </Button>
        <Button size="sm" variant="ghost" onClick={close}>
          Cancel
        </Button>
      </div>
    </form>
  )
}