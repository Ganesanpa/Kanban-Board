import { useMemo } from 'react'
import type { Board } from '@/types'
import { useBoardStore } from './boardStore'

/** Newest first. Pure, so it's easy to test. */
export function sortBoardsByRecent(boards: Record<string, Board>): Board[] {
  return Object.values(boards).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

/**
 * Boards sorted by last update. Subscribes to the stable `boards` record
 * and derives the list in useMemo, so it only re-sorts when boards change.
 */
export function useBoardsByRecent(): Board[] {
  const boards = useBoardStore((s) => s.boards)
  return useMemo(() => sortBoardsByRecent(boards), [boards])
}