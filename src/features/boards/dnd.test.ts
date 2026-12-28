import { describe, expect, it } from 'vitest'
import {
  findColumnId,
  moveToOverContainer,
  reorderInColumn,
  type Layout,
} from './dnd'

const layout: Layout = {
  a: ['1', '2', '3'],
  b: ['4'],
  c: [],
}

describe('findColumnId', () => {
  it('finds the column of a task, or returns the column itself', () => {
    expect(findColumnId(layout, '2')).toBe('a')
    expect(findColumnId(layout, 'b')).toBe('b')
  })

  it('returns undefined for unknown ids', () => {
    expect(findColumnId(layout, 'nope')).toBeUndefined()
  })
})

describe('moveToOverContainer', () => {
  it('inserts before the hovered task', () => {
    const next = moveToOverContainer(layout, '1', '4', false)
    expect(next.a).toEqual(['2', '3'])
    expect(next.b).toEqual(['1', '4'])
  })

  it('inserts after the hovered task when the card is below it', () => {
    const next = moveToOverContainer(layout, '1', '4', true)
    expect(next.b).toEqual(['4', '1'])
  })

  it('moves into an empty column when hovering it', () => {
    const next = moveToOverContainer(layout, '1', 'c', false)
    expect(next.c).toEqual(['1'])
    expect(next.a).toEqual(['2', '3'])
  })

  it('appends when hovering the column itself', () => {
    expect(moveToOverContainer(layout, '1', 'b', false).b).toEqual(['4', '1'])
  })

  it('does nothing inside the same column', () => {
    expect(moveToOverContainer(layout, '1', '3', false)).toBe(layout)
  })

  it('ignores unknown ids', () => {
    expect(moveToOverContainer(layout, '1', 'nope', false)).toBe(layout)
    expect(moveToOverContainer(layout, 'nope', '4', false)).toBe(layout)
  })
})

describe('reorderInColumn', () => {
  it('moves a task forward', () => {
    expect(reorderInColumn(layout, '1', '3').a).toEqual(['2', '3', '1'])
  })

  it('moves a task backward', () => {
    expect(reorderInColumn(layout, '3', '1').a).toEqual(['3', '1', '2'])
  })

  it('moves to the end when dropped on the column itself', () => {
    expect(reorderInColumn(layout, '1', 'a').a).toEqual(['2', '3', '1'])
  })

  it('returns the same layout when the position is unchanged', () => {
    expect(reorderInColumn(layout, '2', '2')).toBe(layout)
  })

  it('ignores targets in other columns', () => {
    expect(reorderInColumn(layout, '1', '4')).toBe(layout)
  })
})