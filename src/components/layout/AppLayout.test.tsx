import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useUiStore } from '@/stores/uiStore'

function renderApp() {
  const router = createMemoryRouter(routes, { initialEntries: ['/dashboard'] })
  return render(<RouterProvider router={router} />)
}

describe('AppLayout', () => {
  beforeEach(() => {
    useUiStore.setState({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      createBoardOpen: false,
    })
  })

  it('renders the main navigation links', () => {
    renderApp()
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Boards' })).toBeInTheDocument()
  })

  it('toggles the sidebar and updates the button label', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(useUiStore.getState().sidebarCollapsed).toBe(true)
    expect(
      screen.getByRole('button', { name: 'Expand sidebar' }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the create-board dialog from the topbar', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'New board' }))
    expect(screen.getByRole('dialog', { name: 'New board' })).toBeInTheDocument()
  })
})