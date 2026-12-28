import { beforeEach, describe, expect, it } from 'vitest'
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'

function renderBoard() {
  const boardId = useBoardStore.getState().createBoard({
    title: 'Roadmap',
  })

  const [todo] = useBoardStore.getState().boards[boardId].columnIds

  const taskId = useBoardStore.getState().addTask(todo, 'Write docs')!

  const router = createMemoryRouter(routes, {
    initialEntries: [`/boards/${boardId}`],
  })

  render(<RouterProvider router={router} />)

  return { boardId, taskId, router }
}

describe('TaskModal', () => {
beforeEach(() => {
  cleanup()

  useBoardStore.setState({
    boards: {},
    columns: {},
    tasks: {},
  })

  useUiStore.setState({
    activeTaskId: null,
  })
})

  it('opens on click, edits the task and saves', async () => {
    const user = userEvent.setup()
    const { taskId } = renderBoard()

    await user.click(screen.getByRole('heading', { level: 3, name: 'Write docs' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit task' })

    const title = within(dialog).getByLabelText('Title')
    expect(title).toHaveValue('Write docs')
    await user.clear(title)
    await user.type(title, 'Ship docs')

    await user.click(within(dialog).getByRole('radio', { name: 'High' }))
    await user.type(
      within(dialog).getByLabelText('Add checklist item'),
      'Write tests{Enter}',
    )
    expect(within(dialog).getByLabelText('Checklist item 1')).toHaveValue(
      'Write tests',
    )

    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    await waitFor(() =>
      expect(useBoardStore.getState().tasks[taskId].title).toBe('Ship docs'),
    )
    const saved = useBoardStore.getState().tasks[taskId]
    expect(saved.priority).toBe('high')
    expect(saved.checklist).toHaveLength(1)
    expect(saved.checklist[0]).toMatchObject({ text: 'Write tests', done: false })
    expect(useUiStore.getState().activeTaskId).toBeNull()
  })

  it('opens from the keyboard with Enter', async () => {
    const user = userEvent.setup()
    renderBoard()

    const todo = screen.getByRole('region', { name: 'To Do' })
    const item = within(todo).getAllByRole('listitem')[0]
    act(() => {
      item.focus()
    })
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('dialog', { name: 'Edit task' }),
    ).toBeInTheDocument()
  })

  it('shows a validation error and saves nothing when the title is empty', async () => {
    const user = userEvent.setup()
    const { taskId } = renderBoard()

    await user.click(screen.getByRole('heading', { level: 3, name: 'Write docs' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit task' })

    await user.clear(within(dialog).getByLabelText('Title'))
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Title is required',
    )
    expect(useBoardStore.getState().tasks[taskId].title).toBe('Write docs')
    expect(screen.getByRole('dialog', { name: 'Edit task' })).toBeInTheDocument()
  })
})