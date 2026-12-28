import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'
import { BoardView } from './BoardView'

export default function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>()
  const board = useBoardStore((s) => (boardId ? s.boards[boardId] : undefined))
  const closeTask = useUiStore((s) => s.closeTask)

  // Leaving this board (or the page) must not leave a task "open" in the store,
  // or it would pop open again when you come back.
  useEffect(() => closeTask, [boardId, closeTask])

  if (!board) {
    return (
      <section className="p-4 sm:p-6 lg:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">Board not found</h1>
        <Link
          to="/boards"
          className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
        >
          Back to boards
        </Link>
      </section>
    )
  }

  return <BoardView board={board} />
}