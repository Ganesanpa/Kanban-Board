import { TaskModal } from '@/features/tasks/TaskModal'
import type { Board } from '@/types'
import { BoardCanvas } from './BoardCanvas'
import { BoardFilterBar } from './BoardFilterBar'
import { BoardHeader } from './BoardHeader'
import { useBoardFilters } from './useBoardFilters'
import { useFilteredLayout } from './useFilteredLayout'

/** Everything shown for an existing board. Split from BoardPage so hooks can take a real board. */
export function BoardView({ board }: { board: Board }) {
  const { filters, update, clear } = useBoardFilters(board)
  const { visible, shown, total } = useFilteredLayout(board, filters)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BoardHeader board={board} />
      <BoardFilterBar
        board={board}
        filters={filters}
        onChange={update}
        onClear={clear}
        shown={shown}
        total={total}
      />
      <BoardCanvas board={board} visible={visible} />
      <TaskModal />
    </div>
  )
}