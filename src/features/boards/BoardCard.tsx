import { Link } from 'react-router-dom'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Board } from '@/types'
import type { BoardProgress } from './stats'

interface BoardCardProps {
  board: Board
  progress: BoardProgress
  onDelete?: (board: Board) => void
}

export function BoardCard({ board, progress, onDelete }: BoardCardProps) {
  return (
    <article className="group relative rounded-xl border border-border bg-surface p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/40">
      <div
        className="mb-3 h-1.5 w-10 rounded-full"
        style={{ backgroundColor: board.color }}
        aria-hidden
      />

      <h2 className="pr-8 text-sm font-semibold tracking-tight">
        {/* The ::after stretches this link over the whole card. */}
        <Link
          to={`/boards/${board.id}`}
          className="after:absolute after:inset-0 after:rounded-xl"
        >
          {board.title}
        </Link>
      </h2>

      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
        {board.description || 'No description'}
      </p>

      <div
        role="progressbar"
        aria-label={`${board.title} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-success transition-[width] duration-300"
          style={{ width: `${progress.percent}%` }}
        />
      </div>

      <p className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>
          {progress.done}/{progress.total} tasks done
        </span>
        <span>
          {formatDistanceToNow(parseISO(board.updatedAt), { addSuffix: true })}
        </span>
      </p>

      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${board.title}`}
          onClick={() => onDelete(board)}
          className="absolute right-2 top-2 z-10 size-8 hover:text-danger focus-visible:opacity-100 can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:group-focus-within:opacity-100"
        >
          <Trash2 className="size-4" />
        </Button>
      )}
    </article>
  )
}