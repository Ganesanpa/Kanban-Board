import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EditableTitle } from '@/components/ui/EditableTitle'
import { useBoardStore } from '@/stores/boardStore'
import type { Board } from '@/types'
import { BoardSettingsModal } from './BoardSettingsModal'
import { getBoardProgress } from './stats'

export function BoardHeader({ board }: { board: Board }) {
  const updateBoard = useBoardStore((s) => s.updateBoard)
  const columns = useBoardStore((s) => s.columns)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const progress = useMemo(
    () => getBoardProgress(board, columns),
    [board, columns],
  )

  return (
    <header className="space-y-2 px-4 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
      <Link
        to="/boards"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden /> Boards
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="size-3 shrink-0 rounded-full"
              style={{ backgroundColor: board.color }}
              aria-hidden
            />
            <h1 className="min-w-0 text-2xl font-semibold tracking-tight">
              <EditableTitle
                value={board.title}
                inputLabel="Board name"
                onSave={(title) => updateBoard(board.id, { title })}
              />
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {progress.done} of {progress.total} tasks done
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSettingsOpen(true)}
        >
          <Users className="size-4" aria-hidden /> Members &amp; labels
        </Button>
      </div>

      {board.description && (
        <p className="max-w-2xl text-sm text-muted-foreground">
          {board.description}
        </p>
      )}

      <BoardSettingsModal
        board={board}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
    </header>
  )
}