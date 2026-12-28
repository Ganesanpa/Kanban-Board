import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useBoardStore } from '@/stores/boardStore'
import { axe } from './axe'
import { renderApp, resetStores } from './helpers'

function seedBoard() {
  const { createBoard, addTask, addMember, updateTask } = useBoardStore.getState()
  const boardId = createBoard({ title: 'Roadmap', description: 'Q4 plan' })
  addMember(boardId, 'Asha K')
  const [todo] = useBoardStore.getState().boards[boardId].columnIds
  const taskId = addTask(todo, 'Write docs')!
  updateTask(taskId, {
    priority: 'high',
    dueDate: '2026-12-01',
    labelIds: ['bug'],
    checklist: [{ id: 'c1', text: 'Draft', done: false }],
  })
  addTask(todo, 'Fix bug')
  return { boardId, taskId }
}

describe('accessibility (axe)', () => {
  beforeEach(resetStores)

  it('landing page has no violations', async () => {
    const { container } = renderApp('/')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('empty dashboard has no violations', async () => {
    const { container } = renderApp('/dashboard')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('dashboard with boards has no violations', async () => {
    seedBoard()
    const { container } = renderApp('/dashboard')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('boards page has no violations', async () => {
    seedBoard()
    const { container } = renderApp('/boards')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('board page has no violations', async () => {
    const { boardId } = seedBoard()
    const { container } = renderApp(`/boards/${boardId}`)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('task modal has no violations', async () => {
    const user = userEvent.setup()
    const { boardId } = seedBoard()
    renderApp(`/boards/${boardId}`)

    await user.click(screen.getByRole('heading', { level: 3, name: 'Write docs' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit task' })

    expect(await axe(dialog)).toHaveNoViolations()
  })

  it('members and labels dialog has no violations', async () => {
    const user = userEvent.setup()
    const { boardId } = seedBoard()
    renderApp(`/boards/${boardId}`)

    await user.click(screen.getByRole('button', { name: 'Members & labels' }))
    const dialog = await screen.findByRole('dialog', { name: 'Members & labels' })

    expect(await axe(dialog)).toHaveNoViolations()
  })
})