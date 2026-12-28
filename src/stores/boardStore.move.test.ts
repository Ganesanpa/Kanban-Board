import { beforeEach, describe, expect, it } from 'vitest'
import { getBoardProgress } from '@/features/boards/stats'
import { useBoardStore } from './boardStore'

function setup() {
  const { createBoard, addTask } = useBoardStore.getState()
  const boardId = createBoard({ title: 'B' })
  const [todo, doing, done] = useBoardStore.getState().boards[boardId].columnIds
  const a = addTask(todo, 'A')!
  const b = addTask(todo, 'B')!
  const c = addTask(doing, 'C')!
  return { boardId, todo, doing, done, a, b, c }
}

const ids = (columnId: string) =>
  useBoardStore.getState().columns[columnId].taskIds

describe('boardStore moveTask', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('reorders a task within its column', () => {
    const { todo, a, b } = setup()
    useBoardStore.getState().moveTask(a, todo, 1)
    expect(ids(todo)).toEqual([b, a])
  })

  it('does not touch the state when the position is unchanged', () => {
    const { todo, a } = setup()
    const before = useBoardStore.getState()
    useBoardStore.getState().moveTask(a, todo, 0)
    expect(useBoardStore.getState()).toBe(before)
  })

  it('moves a task to another column and updates its columnId', () => {
    const { todo, doing, a, b, c } = setup()
    useBoardStore.getState().moveTask(a, doing, 0)

    expect(ids(todo)).toEqual([b])
    expect(ids(doing)).toEqual([a, c])
    expect(useBoardStore.getState().tasks[a].columnId).toBe(doing)
  })

  it('clamps an out-of-range index', () => {
    const { doing, a, c } = setup()
    useBoardStore.getState().moveTask(a, doing, 99)
    expect(ids(doing)).toEqual([c, a])
  })

  it('ignores unknown tasks and columns', () => {
    const { a } = setup()
    const before = useBoardStore.getState()
    useBoardStore.getState().moveTask('missing', 'missing', 0)
    useBoardStore.getState().moveTask(a, 'missing', 0)
    expect(useBoardStore.getState()).toBe(before)
  })

  it('refuses to move a task to a column on another board', () => {
    const { a, todo } = setup()
    const otherId = useBoardStore.getState().createBoard({ title: 'Other' })
    const [otherColumn] = useBoardStore.getState().boards[otherId].columnIds

    useBoardStore.getState().moveTask(a, otherColumn, 0)
    expect(ids(otherColumn)).toEqual([])
    expect(ids(todo)).toContain(a)
  })

  it('counts a task moved into a done column as completed', () => {
    const { boardId, done, a } = setup()
    useBoardStore.getState().moveTask(a, done, 0)

    const { boards, columns } = useBoardStore.getState()
    expect(getBoardProgress(boards[boardId], columns)).toMatchObject({
      total: 3,
      done: 1,
    })
  })
})