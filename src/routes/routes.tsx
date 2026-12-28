import type { RouteObject } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import DashboardPage from '@/features/dashboard/DashboardPage'
import BoardsPage from '@/features/boards/BoardsPage'
import BoardPage from '@/features/boards/BoardPage'
import DesignSystemPage from '@/features/design-system/DesignSystemPage'
import LandingPage from '@/features/landing/LandingPage'
import NotFoundPage from './NotFoundPage'

export const routes: RouteObject[] = [
  // Public landing page: no sidebar, no topbar.
  { path: '/', element: <LandingPage /> },
  {
    // A pathless layout route: AppLayout wraps everything inside the app.
    element: <AppLayout />,
    children: [
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'boards', element: <BoardsPage /> },
      { path: 'boards/:boardId', element: <BoardPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  // Preview page exists only in development; it's excluded from production builds.
  ...(import.meta.env.DEV
    ? [{ path: '/design-system', element: <DesignSystemPage /> }]
    : []),
]