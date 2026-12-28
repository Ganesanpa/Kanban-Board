
import { useMemo, useState } from 'react'
import { LayoutGrid, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'
import { captureBoard } from '@/stores/snapshots'
import type { Board } from '@/types'
import { BoardCard } from './BoardCard'
import { getBoardProgress } from './stats'

export default function BoardsPage() {
  const boards = useBoardStore((s) => s.boards)
  const columns = useBoardStore((s) => s.columns)
  const deleteBoard = useBoardStore((s) => s.deleteBoard)
  const restoreBoard = useBoardStore((s) => s.restoreBoard)
  const setCreateBoardOpen = useUiStore((s) => s.setCreateBoardOpen)

  const [pending, setPending] = useState<Board | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const items = useMemo(
    () =>
      Object.values(boards)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((board) => ({ board, progress: getBoardProgress(board, columns) })),
    [boards, columns],
  )

  function requestDelete(board: Board) {
    setPending(board)
    setConfirmOpen(true)
  }

  function confirmDelete() {
    if (!pending) return

    const snapshot = captureBoard(
      useBoardStore.getState(),
      pending.id,
    )

    if (!snapshot) return

    deleteBoard(pending.id)

    toast.success(`Deleted “${pending.title}”`, {
      action: {
        label: 'Undo',
        onClick: () => restoreBoard(snapshot),
      },
    })
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Boards</h1>
          <p className="text-sm text-muted-foreground">
            All your boards in one place.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No boards yet"
          description="Boards organize your work into columns and tasks. Create one to get started."
          action={
            <Button onClick={() => setCreateBoardOpen(true)}>
              <Plus className="size-4" aria-hidden /> Create your first board
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(({ board, progress }) => (
            <li key={board.id}>
              <BoardCard
                board={board}
                progress={progress}
                onDelete={requestDelete}
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete board?"
        description={`This permanently deletes “${pending?.title ?? ''}” and all of its tasks.`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
      />
    </section>
  )
}
