import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useBoardStore } from '@/stores/boardStore'

describe('BoardSettingsModal', () => {
  beforeEach(() => {
    useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  })

  it('adds a member from the board header', async () => {
    const user = userEvent.setup()
    const boardId = useBoardStore.getState().createBoard({ title: 'Roadmap' })
    const router = createMemoryRouter(routes, {
      initialEntries: [`/boards/${boardId}`],
    })
    render(<RouterProvider router={router} />)

    await user.click(screen.getByRole('button', { name: 'Members & labels' }))
    const dialog = await screen.findByRole('dialog', { name: 'Members & labels' })

    await user.type(within(dialog).getByLabelText('Member name'), 'Asha K')
    await user.click(within(dialog).getByRole('button', { name: 'Add member' }))

    expect(
      useBoardStore.getState().boards[boardId].members.map((m) => m.name),
    ).toEqual(['Asha K'])
    expect(within(dialog).getByText('Asha K')).toBeInTheDocument()
  })
})