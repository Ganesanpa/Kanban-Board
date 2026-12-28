import { beforeEach, describe, expect, it } from 'vitest'
import { useBoardStore } from './boardStore'

const reset = () =>
  useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })

describe('boardStore', () => {
  beforeEach(reset)

  it('creates a board with three default columns, the last one marked done', () => {
    const id = useBoardStore.getState().createBoard({ title: 'Roadmap' })
    const { boards, columns } = useBoardStore.getState()

    const board = boards[id]
    expect(board.title).toBe('Roadmap')
    expect(board.columnIds).toHaveLength(3)
    expect(columns[board.columnIds[2]].isDone).toBe(true)
    expect(columns[board.columnIds[0]].isDone).toBe(false)
  })

  it('updates a board', () => {
    const id = useBoardStore.getState().createBoard({ title: 'Old' })
    useBoardStore.getState().updateBoard(id, { title: 'New' })
    expect(useBoardStore.getState().boards[id].title).toBe('New')
  })

  it('deletes a board together with its columns', () => {
    const id = useBoardStore.getState().createBoard({ title: 'Temp' })
    useBoardStore.getState().deleteBoard(id)
    const state = useBoardStore.getState()
    expect(state.boards[id]).toBeUndefined()
    expect(Object.keys(state.columns)).toHaveLength(0)
  })

  it('adds, renames and deletes a column', () => {
    const id = useBoardStore.getState().createBoard({ title: 'B' })
    useBoardStore.getState().addColumn(id, 'Review')

    let state = useBoardStore.getState()
    const newColumnId = state.boards[id].columnIds[3]
    expect(state.columns[newColumnId].title).toBe('Review')

    state.renameColumn(newColumnId, 'QA')
    expect(useBoardStore.getState().columns[newColumnId].title).toBe('QA')

    state.deleteColumn(newColumnId)
    state = useBoardStore.getState()
    expect(state.columns[newColumnId]).toBeUndefined()
    expect(state.boards[id].columnIds).toHaveLength(3)
  })
})