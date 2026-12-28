import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'
import { CreateBoardModal } from './CreateBoardModal'

function renderModal() {
  const router = createMemoryRouter([
    { path: '/', element: <CreateBoardModal /> },
    { path: '/boards/:boardId', element: <p>Board page</p> },
  ])
  return render(<RouterProvider router={router} />)
}

describe('CreateBoardModal', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
    useUiStore.setState({ createBoardOpen: true })
  })

  it('creates a board, closes, and navigates to it', async () => {
    const user = userEvent.setup()
    renderModal()

    await user.type(screen.getByLabelText('Name'), 'Launch plan')
    await user.click(screen.getByRole('button', { name: 'Create board' }))

    expect(await screen.findByText('Board page')).toBeInTheDocument()
    const boards = Object.values(useBoardStore.getState().boards)
    expect(boards).toHaveLength(1)
    expect(boards[0].title).toBe('Launch plan')
    expect(useUiStore.getState().createBoardOpen).toBe(false)
  })

  it('shows a validation error and creates nothing when the name is empty', async () => {
    const user = userEvent.setup()
    renderModal()

    await user.click(screen.getByRole('button', { name: 'Create board' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Give your board a name',
    )
    expect(Object.keys(useBoardStore.getState().boards)).toHaveLength(0)
  })
})