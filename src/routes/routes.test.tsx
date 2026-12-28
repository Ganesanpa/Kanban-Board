import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from './routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('routes', () => {
  it('renders the landing page at /', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { level: 1, name: /organize your work/i }),
    ).toBeInTheDocument()
  })

  it('renders the dashboard at /dashboard', () => {
    renderAt('/dashboard')
    expect(screen.getByRole('heading', { name: /dashboard/i })).toBeInTheDocument()
  })

  it('renders the boards page at /boards', () => {
    renderAt('/boards')
    expect(screen.getByRole('heading', { name: /^boards$/i })).toBeInTheDocument()
  })

  it('shows "Board not found" for an unknown board id', () => {
    renderAt('/boards/does-not-exist')
    expect(screen.getByRole('heading', { name: /board not found/i })).toBeInTheDocument()
  })

  it('shows a 404 page for unknown routes', () => {
    renderAt('/nope')
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
  })
})