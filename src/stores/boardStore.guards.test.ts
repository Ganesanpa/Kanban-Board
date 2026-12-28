import { beforeEach, describe, expect, it } from 'vitest'
import { useBoardStore } from './boardStore'

const state = () => useBoardStore.getState()

function setup() {
  const boardId = state().createBoard({ title: 'B' })
  const [todo] = state().boards[boardId].columnIds
  const taskId = state().addTask(todo, 'Task')!
  return { boardId, todo, taskId }
}

describe('boardStore guards', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('falls back to a default name for a blank board title', () => {
    const id = state().createBoard({ title: '   ' })
    expect(state().boards[id].title).toBe('Untitled board')
  })

  it('rejects a blank board title on update', () => {
    const { boardId } = setup()
    const before = state()
    state().updateBoard(boardId, { title: '  ' })
    expect(state()).toBe(before)
  })

  it('ignores blank or unchanged column names and trims new ones', () => {
    const { todo } = setup()
    const before = state()
    state().renameColumn(todo, '   ')
    state().renameColumn(todo, 'To Do')
    expect(state()).toBe(before)

    state().renameColumn(todo, '  Backlog ')
    expect(state().columns[todo].title).toBe('Backlog')
  })

  it('ignores blank column names when adding', () => {
    const { boardId } = setup()
    state().addColumn(boardId, '   ')
    expect(state().boards[boardId].columnIds).toHaveLength(3)
  })

  it('drops unknown assignees and labels when updating a task', () => {
    const { taskId } = setup()
    state().updateTask(taskId, {
      assigneeId: 'ghost',
      labelIds: ['bug', 'ghost'],
    })
    expect(state().tasks[taskId]).toMatchObject({
      assigneeId: null,
      labelIds: ['bug'],
    })
  })
})