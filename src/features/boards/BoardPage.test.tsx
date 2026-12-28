import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useBoardStore } from '@/stores/boardStore'

function renderBoard() {
  const boardId = useBoardStore
    .getState()
    .createBoard({ title: 'Roadmap', description: 'Q4 plan' })
  const router = createMemoryRouter(routes, {
    initialEntries: [`/boards/${boardId}`],
  })
  render(<RouterProvider router={router} />)
  return boardId
}

describe('BoardPage', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('renders the board title and its default columns', () => {
    renderBoard()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Roadmap' }),
    ).toBeInTheDocument()
    for (const name of ['To Do', 'In Progress', 'Done']) {
      expect(
        screen.getByRole('heading', { level: 2, name }),
      ).toBeInTheDocument()
    }
  })

  it('adds a task from the quick-add form', async () => {
    const user = userEvent.setup()
    const boardId = renderBoard()

    await user.click(screen.getAllByRole('button', { name: 'Add task' })[0])
    await user.type(
      screen.getByRole('textbox', { name: 'Task title' }),
      'Write docs{Enter}',
    )

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Write docs' }),
    ).toBeInTheDocument()

    const { boards, columns } = useBoardStore.getState()
    expect(columns[boards[boardId].columnIds[0]].taskIds).toHaveLength(1)
  })

  it('adds a column', async () => {
    const user = userEvent.setup()
    const boardId = renderBoard()

    await user.click(screen.getByRole('button', { name: 'Add column' }))
    await user.type(
      screen.getByRole('textbox', { name: 'Column name' }),
      'Review{Enter}',
    )

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Review' }),
    ).toBeInTheDocument()
    expect(useBoardStore.getState().boards[boardId].columnIds).toHaveLength(4)
  })

  it('renames a column inline', async () => {
    const user = userEvent.setup()
    const boardId = renderBoard()

    await user.click(screen.getByRole('button', { name: 'To Do' }))
    const input = screen.getByRole('textbox', { name: 'Rename column' })
    await user.clear(input)
    await user.type(input, 'Backlog{Enter}')

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Backlog' }),
    ).toBeInTheDocument()
    const { boards, columns } = useBoardStore.getState()
    expect(columns[boards[boardId].columnIds[0]].title).toBe('Backlog')
  })

  it('cancels an inline rename with Escape', async () => {
    const user = userEvent.setup()
    const boardId = renderBoard()

    await user.click(screen.getByRole('button', { name: 'To Do' }))
    await user.type(
      screen.getByRole('textbox', { name: 'Rename column' }),
      'Nope{Escape}',
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'To Do' }),
    ).toBeInTheDocument()
    const { boards, columns } = useBoardStore.getState()
    expect(columns[boards[boardId].columnIds[0]].title).toBe('To Do')
  })
})