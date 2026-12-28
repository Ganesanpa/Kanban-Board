import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { useBoardStore } from '@/stores/boardStore'
import { renderApp, resetStores } from './helpers'

vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
  Toaster: () => null,
}))

const state = () => useBoardStore.getState()

function pressUndo() {
  const successCall = vi.mocked(toast.success).mock.lastCall
  const regularCall = vi.mocked(toast).mock.lastCall

  const call = regularCall ?? successCall

  expect(call).toBeDefined()

  const action = call?.[1]?.action

  expect(action).toBeDefined()

  if (
    action &&
    typeof action === 'object' &&
    'onClick' in action &&
    typeof action.onClick === 'function'
  ) {
    action.onClick({} as React.MouseEvent<HTMLButtonElement>)
  } else {
    throw new Error('Undo action not found')
  }
}


describe('user flows', () => {
  beforeEach(() => {
    resetStores()
    vi.clearAllMocks()
  })

  it('landing → dashboard → create board → add task → edit → delete → undo', async () => {
    const user = userEvent.setup()
    renderApp('/')

    // Landing page to dashboard
    await user.click(screen.getAllByRole('link', { name: /get started/i })[0])
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()

    // Create a board from the topbar
    await user.click(screen.getByRole('button', { name: 'New board' }))
    await user.type(screen.getByLabelText('Name'), 'Launch plan')
    await user.click(screen.getByRole('button', { name: 'Create board' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Launch plan' }),
    ).toBeInTheDocument()

    // Add a task with quick-add
    await user.click(screen.getAllByRole('button', { name: 'Add task' })[0])
    await user.type(screen.getByRole('textbox', { name: 'Task title' }), 'Write docs{Enter}')
    await user.click(await screen.findByRole('heading', { level: 3, name: 'Write docs' }))

    // Edit it in the modal
    const dialog = await screen.findByRole('dialog', { name: 'Edit task' })
    await user.click(within(dialog).getByRole('radio', { name: 'High' }))
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => {
      const [task] = Object.values(state().tasks)
      expect(task.priority).toBe('high')
    })

    // Delete it, then undo
    await user.click(screen.getByRole('heading', { level: 3, name: 'Write docs' }))
    const again = await screen.findByRole('dialog', { name: 'Edit task' })
    await user.click(within(again).getByRole('button', { name: 'Delete' }))
    const confirm = await screen.findByRole('dialog', { name: 'Delete task?' })
    await user.click(within(confirm).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(Object.keys(state().tasks)).toHaveLength(0))
    pressUndo()
    expect(Object.values(state().tasks)[0].title).toBe('Write docs')
    expect(Object.values(state().tasks)[0].priority).toBe('high')
  },15000)

  it('persists data across a simulated reload', async () => {
    const user = userEvent.setup()
    renderApp('/dashboard')

    await user.click(screen.getByRole('button', { name: 'New board' }))
    await user.type(screen.getByLabelText('Name'), 'Saved board')
    await user.click(screen.getByRole('button', { name: 'Create board' }))
    await screen.findByRole('heading', { level: 1, name: 'Saved board' })

    const raw = localStorage.getItem('kanban-board-data')!
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
    localStorage.setItem('kanban-board-data', raw)
    await useBoardStore.persist.rehydrate()

    expect(Object.values(state().boards).map((b) => b.title)).toEqual(['Saved board'])
  })

  it('deleting a board from the boards page can be undone', async () => {
    const user = userEvent.setup()
    state().createBoard({ title: 'Temp board' })
    renderApp('/boards')

    await user.click(screen.getByRole('button', { name: 'Delete Temp board' }))
    const confirm = await screen.findByRole('dialog', { name: 'Delete board?' })
    await user.click(within(confirm).getByRole('button', { name: 'Delete' }))

    expect(Object.keys(state().boards)).toHaveLength(0)
    pressUndo()
    expect(Object.values(state().boards)[0].title).toBe('Temp board')
  })
})