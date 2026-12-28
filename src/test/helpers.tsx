import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/routes/routes'
import { useBoardStore } from '@/stores/boardStore'
import { useUiStore } from '@/stores/uiStore'

export function resetStores() {
  localStorage.clear()
  useBoardStore.setState({ boards: {}, columns: {}, tasks: {} })
  useUiStore.setState({
    sidebarCollapsed: false,
    mobileNavOpen: false,
    createBoardOpen: false,
    activeTaskId: null,
  })
}

export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...render(<RouterProvider router={router} />) }
}