import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useBoardStore } from '@/stores/boardStore'

function renderBoardWithTasks() {
  const { createBoard, addTask } = useBoardStore.getState()
  const boardId = createBoard({ title: 'Roadmap' })
  const [todo] = useBoardStore.getState().boards[boardId].columnIds
  addTask(todo, 'Write docs')
  addTask(todo, 'Fix bug')

  const router = createMemoryRouter(routes, {
    initialEntries: [`/boards/${boardId}`],
  })
  render(<RouterProvider router={router} />)
}

describe('BoardCanvas', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('renders tasks in order as focusable, sortable list items', () => {
    renderBoardWithTasks()

    const todo = screen.getByRole('region', { name: 'To Do' })
    const items = within(todo).getAllByRole('listitem')

    expect(
      items.map((item) => within(item).getByRole('heading', { level: 3 }).textContent),
    ).toEqual(['Write docs', 'Fix bug'])

    for (const item of items) {
      expect(item).toHaveAttribute('tabindex', '0')
      expect(item).toHaveAttribute('aria-roledescription', 'sortable task')
    }
  })

  it('keeps empty columns as drop targets with an empty message', () => {
    renderBoardWithTasks()
    expect(screen.getAllByText('No tasks yet')).toHaveLength(2)
  })
})