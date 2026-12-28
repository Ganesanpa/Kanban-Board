
import { Link,NavLink } from 'react-router-dom'
import { Columns3, LayoutDashboard, LayoutGrid } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBoardsByRecent } from '@/stores/selectors'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/boards', label: 'Boards', icon: LayoutGrid },
]

interface SidebarContentProps {
  collapsed: boolean
  /** Called after a link is clicked (the mobile drawer uses it to close). */
  onNavigate?: () => void
}

function linkClass(collapsed: boolean, isActive: boolean) {
  return cn(
    'flex items-center gap-3 rounded-lg px-3 py-2 coarse:py-3 text-sm font-medium transition-colors',
    collapsed && 'justify-center px-0',
    isActive
      ? 'bg-primary/10 text-primary'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )
}

export function SidebarContent({ collapsed, onNavigate }: SidebarContentProps) {
   const recentBoards = useBoardsByRecent().slice(0, 5)

  return (
    <div className="flex h-full flex-col">
            <Link
        to="/"
        onClick={onNavigate}
        title="Back to home"
        className={cn(
          'flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-4',
          collapsed && 'justify-center px-0',
        )}
      >
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Columns3 className="size-4" aria-hidden />
        </span>
        <span
          className={cn(
            'text-base font-semibold tracking-tight',
            collapsed && 'sr-only',
          )}
        >
          Kanban
        </span>
      </Link>

      <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto p-3">
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                onClick={onNavigate}
                className={({ isActive }) => linkClass(collapsed, isActive)}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className={cn(collapsed && 'sr-only')}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {!collapsed && recentBoards.length > 0 && (
          <div>
            <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Recent boards
            </h2>
            <ul className="space-y-1">
              {recentBoards.map((board) => (
                <li key={board.id}>
                  <NavLink
                    to={`/boards/${board.id}`}
                    onClick={onNavigate}
                    className={({ isActive }) => linkClass(false, isActive)}
                  >
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: board.color }}
                      aria-hidden
                    />
                    <span className="truncate">{board.title}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </div>
  )
}