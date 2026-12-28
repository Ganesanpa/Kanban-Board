import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'

function renderLanding() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

describe('LandingPage', () => {
  it('shows the headline and both calls to action', () => {
    renderLanding()

    expect(
      screen.getByRole('heading', { level: 1, name: /simplify your workflow/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore Features' })).toHaveAttribute(
      'href',
      '#features',
    )
  })

  it('points every Get Started button at the dashboard', () => {
    renderLanding()

    const links = screen.getAllByRole('link', { name: /get started/i })
    expect(links).toHaveLength(3) // nav, hero, final call to action
    for (const link of links) expect(link).toHaveAttribute('href', '/dashboard')
  })

  it('navigates to the dashboard when Get Started is clicked', async () => {
    const user = userEvent.setup()
    renderLanding()

    await user.click(screen.getAllByRole('link', { name: /get started/i })[0])

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument()
  })

  it('lists the six features', () => {
    renderLanding()

    const section = screen.getByRole('region', {
      name: /everything you need to stay organized/i,
    })
    expect(within(section).getAllByRole('heading', { level: 3 })).toHaveLength(6)
  })

  it('exposes the board preview as a single described image', () => {
    renderLanding()
    expect(
      screen.getByRole('img', { name: /preview of a kanban board/i }),
    ).toBeInTheDocument()
  })
})