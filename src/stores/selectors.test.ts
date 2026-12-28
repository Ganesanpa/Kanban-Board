import { describe, expect, it } from 'vitest'
import type { Board } from '@/types'
import { sortBoardsByRecent } from './selectors'

const board = (id: string, updatedAt: string): Board => ({
  id,
  title: id,
  description: '',
  color: '#000',
  columnIds: [],
  members: [],
  labels: [],
  createdAt: '',
  updatedAt,
})

describe('sortBoardsByRecent', () => {
  it('orders boards newest first without mutating the input', () => {
    const boards = {
      a: board('a', '2026-01-01T00:00:00Z'),
      b: board('b', '2026-03-01T00:00:00Z'),
      c: board('c', '2026-02-01T00:00:00Z'),
    }
    expect(sortBoardsByRecent(boards).map((b) => b.id)).toEqual(['b', 'c', 'a'])
    expect(Object.keys(boards)).toEqual(['a', 'b', 'c'])
  })
})