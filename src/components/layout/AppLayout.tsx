
import { Outlet, useLocation, useMatch } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { CreateBoardModal } from '@/features/boards/CreateBoardModal'
import { cn } from '@/lib/utils'
import { MobileNav } from './MobileNav'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export default function AppLayout() {
  // The board page manages its own scrolling (horizontal columns, vertical lists).
  const onBoardPage = useMatch('/boards/:boardId') !== null
  const { pathname } = useLocation()

  return (
    <div className="flex h-dvh overflow-hidden bg-background pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <Sidebar />
      <MobileNav />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main
          id="main"
          tabIndex={-1}
          className={cn(
            'min-h-0 flex-1 focus:outline-none',
            onBoardPage ? 'flex flex-col overflow-hidden' : 'overflow-y-auto',
          )}
        >
          {onBoardPage ? (
            <ErrorBoundary resetKey={pathname}>
              <Outlet />
            </ErrorBoundary>
          ) : (
            <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
              <ErrorBoundary resetKey={pathname}>
                <Outlet />
              </ErrorBoundary>
            </div>
          )}
        </main>
      </div>

      <CreateBoardModal />
    </div>
  )
}
