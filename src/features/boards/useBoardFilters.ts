import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Board } from '@/types'
import {
  parseFilters,
  sanitizeFilters,
  serializeFilters,
  type FilterState,
} from './filters'

/** Filter state backed by the URL query string. */
export function useBoardFilters(board: Board) {
  const [params, setParams] = useSearchParams()

  const filters = useMemo(
    () => sanitizeFilters(parseFilters(params), board.labels, board.members),
    [params, board.labels, board.members],
  )

  const update = useCallback(
    (patch: Partial<FilterState>) => {
      // `replace` keeps typing and toggling out of the browser history.
      setParams(serializeFilters({ ...filters, ...patch }), { replace: true })
    },
    [filters, setParams],
  )

  const clear = useCallback(() => {
    setParams(new URLSearchParams(), { replace: true })
  }, [setParams])

  return { filters, update, clear }
}