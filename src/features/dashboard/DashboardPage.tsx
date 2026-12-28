import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CircleCheck,
  Clock,
  LayoutGrid,
  ListChecks,
  Plus,
  TriangleAlert,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { BoardCard } from '@/features/boards/BoardCard'
import { getBoardProgress } from '@/features/boards/stats'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'
import { StatCard } from './StatCard'
import { useDashboardStats } from './useDashboardStats'
import { useBoardsByRecent } from '@/stores/selectors'


const RECENT_LIMIT = 4

export default function DashboardPage() {
  const boardList = useBoardsByRecent()
  const columns = useBoardStore((s) => s.columns)
  const setCreateBoardOpen = useUiStore((s) => s.setCreateBoardOpen)
  const stats = useDashboardStats()

   const recent = useMemo(
    () =>
      boardList.slice(0, RECENT_LIMIT).map((board) => ({
        board,
        progress: getBoardProgress(board, columns),
      })),
    [boardList, columns],
  )

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Here’s an overview of your work.
        </p>
      </header>

      <section aria-label="Task statistics">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="Total tasks" value={stats.total} icon={ListChecks} />
          <StatCard label="Completed" value={stats.completed} icon={CircleCheck} tone="success" />
          <StatCard label="Pending" value={stats.pending} icon={Clock} tone="warning" />
          <StatCard label="Overdue" value={stats.overdue} icon={TriangleAlert} tone="danger" />
        </div>
      </section>

      <section aria-labelledby="recent-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="recent-heading" className="text-base font-semibold tracking-tight">
            Recently updated
          </h2>
          {recent.length > 0 && (
            <Link
              to="/boards"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all boards
            </Link>
          )}
        </div>

        {recent.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No boards yet"
            description="Create your first board to start tracking tasks."
            action={
              <Button onClick={() => setCreateBoardOpen(true)}>
                <Plus className="size-4" aria-hidden /> Create your first board
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recent.map(({ board, progress }) => (
              <li key={board.id}>
                <BoardCard board={board} progress={progress} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}