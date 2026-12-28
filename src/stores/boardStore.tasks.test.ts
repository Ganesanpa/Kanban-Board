import { beforeEach, describe, expect, it } from 'vitest'
import { useBoardStore } from './boardStore'

function setup() {
  const boardId = useBoardStore.getState().createBoard({ title: 'B' })
  const board = useBoardStore.getState().boards[boardId]
  return { boardId, columnIds: board.columnIds }
}

describe('boardStore task actions', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('appends a task to the end of a column', () => {
    const { columnIds } = setup()
    const first = useBoardStore.getState().addTask(columnIds[0], 'First')!
    const second = useBoardStore.getState().addTask(columnIds[0], 'Second')!

    const { columns, tasks } = useBoardStore.getState()
    expect(columns[columnIds[0]].taskIds).toEqual([first, second])
    expect(tasks[first]).toMatchObject({
      title: 'First',
      columnId: columnIds[0],
      priority: 'medium',
      dueDate: null,
    })
  })

  it('trims the title and ignores empty ones', () => {
    const { columnIds } = setup()
    const id = useBoardStore.getState().addTask(columnIds[0], '  Ship it  ')!
    expect(useBoardStore.getState().tasks[id].title).toBe('Ship it')

    expect(useBoardStore.getState().addTask(columnIds[0], '   ')).toBeNull()
    expect(Object.keys(useBoardStore.getState().tasks)).toHaveLength(1)
  })

  it('returns null for an unknown column', () => {
    expect(useBoardStore.getState().addTask('missing', 'Task')).toBeNull()
  })

  it('deletes a task and removes it from its column', () => {
    const { columnIds } = setup()
    const id = useBoardStore.getState().addTask(columnIds[0], 'Temp')!
    useBoardStore.getState().deleteTask(id)

    const { columns, tasks } = useBoardStore.getState()
    expect(tasks[id]).toBeUndefined()
    expect(columns[columnIds[0]].taskIds).toEqual([])
  })

  it('toggles the done flag on a column', () => {
    const { columnIds } = setup()
    useBoardStore.getState().toggleColumnDone(columnIds[0])
    expect(useBoardStore.getState().columns[columnIds[0]].isDone).toBe(true)
    useBoardStore.getState().toggleColumnDone(columnIds[0])
    expect(useBoardStore.getState().columns[columnIds[0]].isDone).toBe(false)
  })

  it('deleting a column also deletes its tasks', () => {
    const { columnIds } = setup()
    useBoardStore.getState().addTask(columnIds[0], 'A')
    useBoardStore.getState().addTask(columnIds[1], 'B')
    useBoardStore.getState().deleteColumn(columnIds[0])

    const titles = Object.values(useBoardStore.getState().tasks).map((t) => t.title)
    expect(titles).toEqual(['B'])
  })

  it('deleting a board also deletes its tasks', () => {
    const { boardId, columnIds } = setup()
    useBoardStore.getState().addTask(columnIds[0], 'A')
    useBoardStore.getState().deleteBoard(boardId)
    expect(Object.keys(useBoardStore.getState().tasks)).toHaveLength(0)
  })
})