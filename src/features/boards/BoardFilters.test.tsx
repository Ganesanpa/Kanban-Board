import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useBoardStore } from '@/stores/boardStore'

/** A board with three tasks in "To Do": docs (low), bug (medium), ship (high). */
function renderBoard(search = '') {
  const { createBoard, addTask, updateTask } = useBoardStore.getState()
  const boardId = createBoard({ title: 'Roadmap' })
  const [todo] = useBoardStore.getState().boards[boardId].columnIds
  const docs = addTask(todo, 'Write docs')!
  addTask(todo, 'Fix bug')
  const ship = addTask(todo, 'Ship release')!
  updateTask(docs, { priority: 'low' })
  updateTask(ship, { priority: 'high' })

  const router = createMemoryRouter(routes, {
    initialEntries: [`/boards/${boardId}${search}`],
  })
  render(<RouterProvider router={router} />)
}

const todoColumn = () => screen.getByRole('region', { name: 'To Do' })
const titles = () =>
  within(todoColumn())
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)

describe('board filters', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('applies filters from the URL and reports how many tasks are shown', () => {
    renderBoard('?q=docs')

    expect(titles()).toEqual(['Write docs'])
    expect(screen.getByText(/Showing 1 of 3 tasks/)).toBeInTheDocument()
  })

  it('filters as you type in the search box', async () => {
    const user = userEvent.setup()
    renderBoard()
    expect(titles()).toHaveLength(3)

    await user.type(screen.getByRole('searchbox', { name: 'Search tasks' }), 'bug')

    await waitFor(() => expect(titles()).toEqual(['Fix bug']))
  })

  it('sorts by priority and pauses dragging', async () => {
    const user = userEvent.setup()
    renderBoard()

    await user.selectOptions(screen.getByLabelText('Sort tasks'), 'priority')

    await waitFor(() =>
      expect(titles()).toEqual(['Ship release', 'Fix bug', 'Write docs']),
    )
    for (const item of within(todoColumn()).getAllByRole('listitem')) {
      expect(item).toHaveAttribute('aria-roledescription', 'task')
    }
  })

  it('clears every filter and sort', async () => {
    const user = userEvent.setup()
    renderBoard('?q=docs&sort=priority')
    expect(titles()).toEqual(['Write docs'])

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    await waitFor(() =>
      expect(titles()).toEqual(['Write docs', 'Fix bug', 'Ship release']),
    )
    expect(screen.queryByText(/Showing/)).not.toBeInTheDocument()
  })



    it('has a filters toggle that reports its state and how many filters are set', async () => {
    const user = userEvent.setup()
    renderBoard('?priority=high')

    const toggle = screen.getByRole('button', { name: /^Filters/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveTextContent('1')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })
})