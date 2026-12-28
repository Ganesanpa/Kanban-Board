import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useThemeStore } from '@/stores/themeStore'

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    useThemeStore.setState({ theme: 'system' })
  })

  it('changes the theme from the topbar menu', async () => {
    const user = userEvent.setup()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/dashboard'] })} />)

    // Opening with the keyboard is the most reliable way to drive Radix menus in jsdom.
    const trigger = screen.getByRole('button', { name: 'Change theme' })
    act(() => trigger.focus())
    await user.keyboard('{Enter}')

    expect(await screen.findByRole('menuitemradio', { name: 'System' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await user.click(screen.getByRole('menuitemradio', { name: 'Dark' }))

    expect(useThemeStore.getState().theme).toBe('dark')
  })
})