import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface EditableTitleProps {
  value: string
  onSave: (next: string) => void
  /** Accessible name for the input shown while editing. */
  inputLabel: string
  maxLength?: number
  className?: string
}

/**
 * Text that turns into an input when clicked.
 * Enter or blur saves, Escape cancels. Empty values are ignored.
 * It inherits font styles, so wrap it in a heading to style it.
 */
export function EditableTitle({
  value,
  onSave,
  inputLabel,
  maxLength = 60,
  className,
}: EditableTitleProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)
  // Prevents a second save when the input unmounts and fires a blur event.
  const skipCommit = useRef(false)

  useEffect(() => {
    if (editing) inputRef.current?.select()
  }, [editing])

  function start() {
    skipCommit.current = false
    setDraft(value)
    setEditing(true)
  }

  function commit() {
    if (skipCommit.current) {
      skipCommit.current = false
      return
    }
    skipCommit.current = true
    setEditing(false)
    const next = draft.trim()
    if (next && next !== value) onSave(next)
  }

  function cancel() {
    skipCommit.current = true
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        maxLength={maxLength}
        aria-label={inputLabel}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit()
          if (event.key === 'Escape') cancel()
        }}
        className={cn(
          '-ml-1.5 w-full min-w-0 coarse:text-base rounded-md border border-ring bg-surface px-1.5 py-0.5 focus:outline-none focus:ring-2 focus:ring-ring/20',
          className,
        )}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={start}
      title="Click to rename"
      className={cn(
        '-ml-1.5 block max-w-full truncate rounded-md px-1.5 py-0.5 text-left transition-colors hover:bg-muted',
        className,
      )}
    >
      {value}
    </button>
  )
}