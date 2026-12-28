import { useMemo } from 'react'
import { computeDashboardStats } from '@/features/boards/stats'
import { todayISO } from '@/lib/date'
import { useBoardStore } from '@/stores/boardStore'

/** Derived stats. Subscribes to the stable records, then computes with useMemo. */
export function useDashboardStats() {
  const boards = useBoardStore((s) => s.boards)
  const columns = useBoardStore((s) => s.columns)
  const tasks = useBoardStore((s) => s.tasks)

  return useMemo(
    () => computeDashboardStats(boards, columns, tasks, todayISO()),
    [boards, columns, tasks],
  )
}