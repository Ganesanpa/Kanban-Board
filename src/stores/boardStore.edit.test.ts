import { beforeEach, describe, expect, it } from 'vitest'
import { useBoardStore } from './boardStore'

function setup() {
  const boardId = useBoardStore.getState().createBoard({ title: 'B' })
  const [todo] = useBoardStore.getState().boards[boardId].columnIds
  const taskId = useBoardStore.getState().addTask(todo, 'Task')!
  return { boardId, taskId }
}

const task = (id: string) => useBoardStore.getState().tasks[id]
const board = (id: string) => useBoardStore.getState().boards[id]

describe('boardStore editing', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('updates task fields', () => {
    const { taskId } = setup()
    useBoardStore.getState().updateTask(taskId, {
      priority: 'high',
      description: 'Details',
      dueDate: '2026-12-01',
      labelIds: ['bug'],
      checklist: [{ id: '1', text: 'Step', done: true }],
    })

    expect(task(taskId)).toMatchObject({
      title: 'Task',
      priority: 'high',
      description: 'Details',
      dueDate: '2026-12-01',
      labelIds: ['bug'],
      checklist: [{ id: '1', text: 'Step', done: true }],
    })
  })

  it('trims the title and rejects a blank one', () => {
    const { taskId } = setup()
    useBoardStore.getState().updateTask(taskId, { title: '  New  ' })
    expect(task(taskId).title).toBe('New')

    const before = useBoardStore.getState()
    useBoardStore.getState().updateTask(taskId, { title: '   ' })
    expect(useBoardStore.getState()).toBe(before)
  })

  it('ignores updates to unknown tasks', () => {
    setup()
    const before = useBoardStore.getState()
    useBoardStore.getState().updateTask('missing', { priority: 'low' })
    expect(useBoardStore.getState()).toBe(before)
  })

  it('adds members and ignores blank names', () => {
    const { boardId } = setup()
    useBoardStore.getState().addMember(boardId, '  Asha K ')
    useBoardStore.getState().addMember(boardId, '   ')

    const { members } = board(boardId)
    expect(members).toHaveLength(1)
    expect(members[0]).toMatchObject({ name: 'Asha K' })
    expect(members[0].color).toMatch(/^#/)
  })

  it('removing a member unassigns their tasks', () => {
    const { boardId, taskId } = setup()
    useBoardStore.getState().addMember(boardId, 'Asha')
    const memberId = board(boardId).members[0].id
    useBoardStore.getState().updateTask(taskId, { assigneeId: memberId })

    useBoardStore.getState().removeMember(boardId, memberId)
    expect(board(boardId).members).toEqual([])
    expect(task(taskId).assigneeId).toBeNull()
  })

  it('adds a label, and removing it strips it from tasks', () => {
    const { boardId, taskId } = setup()
    const defaults = board(boardId).labels.length

    useBoardStore.getState().addLabel(boardId, 'Urgent', '#ef4444')
    useBoardStore.getState().addLabel(boardId, '  ', '#ef4444')
    expect(board(boardId).labels).toHaveLength(defaults + 1)

    const labelId = board(boardId).labels[defaults].id
    useBoardStore.getState().updateTask(taskId, { labelIds: ['bug', labelId] })
    useBoardStore.getState().removeLabel(boardId, labelId)

    expect(board(boardId).labels).toHaveLength(defaults)
    expect(task(taskId).labelIds).toEqual(['bug'])
  })
})