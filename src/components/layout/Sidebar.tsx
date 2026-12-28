import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/uiStore'
import { SidebarContent } from './SidebarContent'

export function Sidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed)

  return (
    <aside
      className={cn(
        'hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:block',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  )
}