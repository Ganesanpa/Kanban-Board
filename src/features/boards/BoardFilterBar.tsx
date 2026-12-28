import { useCallback, useEffect, useState } from 'react'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { controlStyles } from '@/components/ui/field-utils'
import { PRIORITY_CONFIG } from '@/features/tasks/priority'
import { cn } from '@/lib/utils'
import type { Board, Priority } from '@/types'
import {
  countActiveFilters,
  isViewActive,
  UNASSIGNED,
  type DueFilter,
  type FilterState,
  type SortKey,
} from './filters'

const SEARCH_DEBOUNCE_MS = 250

const selectClass = cn(controlStyles, 'h-9 w-auto pr-8')

const DUE_OPTIONS: { value: DueFilter; label: string }[] = [
  { value: 'any', label: 'Any due date' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due today' },
  { value: 'week', label: 'Next 7 days' },
  { value: 'none', label: 'No due date' },
]

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'manual', label: 'Manual order' },
  { value: 'priority', label: 'Priority (high first)' },
  { value: 'due', label: 'Due date (earliest first)' },
]

const PRIORITY_ORDER: Priority[] = ['low', 'medium', 'high']

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

function CountBadge({ count, suffix }: { count: number; suffix: string }) {
  return (
    <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-primary-foreground">
      {count}
      <span className="sr-only"> {suffix}</span>
    </span>
  )
}

/**
 * Keeps its own text while you type and only writes to the URL after a short
 * pause. When the URL changes from elsewhere (e.g. "Clear filters"), it follows.
 */
function SearchBox({
  query,
  onChange,
}: {
  query: string
  onChange: (query: string) => void
}) {
  const [value, setValue] = useState(query)
  const [lastQuery, setLastQuery] = useState(query)

  // Adjusting state during render is React's recommended way to follow a prop.
  // The check against `value.trim()` avoids clobbering text still being typed.
  if (query !== lastQuery) {
    setLastQuery(query)
    if (query !== value.trim()) setValue(query)
  }

  useEffect(() => {
    // `query` is stored trimmed, so compare trimmed text to avoid an update loop.
    if (value.trim() === query) return
    const timer = setTimeout(() => onChange(value), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [value, query, onChange])

  return (
    <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search tasks…"
        aria-label="Search tasks"
        autoComplete="off"
        className={cn(controlStyles, 'h-9 pl-9')}
      />
    </div>
  )
}

interface MenuOption {
  value: string
  label: string
  color?: string
}

function FilterMenu({
  label,
  options,
  selected,
  onToggle,
  emptyText,
}: {
  label: string
  options: MenuOption[]
  selected: string[]
  onToggle: (value: string) => void
  emptyText: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="sm" className="h-9">
          {label}
          {selected.length > 0 && (
            <CountBadge count={selected.length} suffix="selected" />
          )}
          <ChevronDown className="size-3.5" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {options.length === 0 ? (
          <p className="px-2.5 py-2 text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.value}
              checked={selected.includes(option.value)}
              onCheckedChange={() => onToggle(option.value)}
              // Keep the menu open so several options can be ticked in a row.
              onSelect={(event) => event.preventDefault()}
            >
              {option.color && (
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: option.color }}
                  aria-hidden
                />
              )}
              {option.label}
            </DropdownMenuCheckboxItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface BoardFilterBarProps {
  board: Board
  filters: FilterState
  onChange: (patch: Partial<FilterState>) => void
  onClear: () => void
  shown: number
  total: number
}

export function BoardFilterBar({
  board,
  filters,
  onChange,
  onClear,
  shown,
  total,
}: BoardFilterBarProps) {
  const active = isViewActive(filters)
  const activeCount = countActiveFilters(filters)
  // Only matters below `sm`; from `sm` up the controls are always visible.
  const [expanded, setExpanded] = useState(false)
  const setQuery = useCallback((query: string) => onChange({ query }), [onChange])

  return (
    <div
      role="search"
      aria-label="Filter tasks"
      className="space-y-2 px-4 pb-3 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox query={filters.query} onChange={setQuery} />

        <Button
          variant="secondary"
          size="sm"
          className="h-9 sm:hidden"
          aria-expanded={expanded}
          aria-controls="filter-controls"
          onClick={() => setExpanded((value) => !value)}
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
          {activeCount > 0 && <CountBadge count={activeCount} suffix="active" />}
        </Button>

        {/*
          Below `sm` this is a full-width row that opens and closes.
          From `sm` up, `contents` removes the wrapper box so its children
          sit in the same wrapping row as the search box.
        */}
        <div
          id="filter-controls"
          className={cn(
            expanded ? 'flex' : 'hidden',
            'basis-full flex-wrap items-center gap-2 sm:contents',
          )}
        >
          <FilterMenu
            label="Priority"
            emptyText="No priorities"
            options={PRIORITY_ORDER.map((priority) => ({
              value: priority,
              label: PRIORITY_CONFIG[priority].label,
            }))}
            selected={filters.priorities}
            onToggle={(value) =>
              onChange({ priorities: toggleValue(filters.priorities, value as Priority) })
            }
          />

          <FilterMenu
            label="Labels"
            emptyText="No labels yet"
            options={board.labels.map((label) => ({
              value: label.id,
              label: label.name,
              color: label.color,
            }))}
            selected={filters.labelIds}
            onToggle={(value) =>
              onChange({ labelIds: toggleValue(filters.labelIds, value) })
            }
          />

          <select
            aria-label="Assignee"
            value={filters.assignee}
            onChange={(event) => onChange({ assignee: event.target.value })}
            className={selectClass}
          >
            <option value="">Anyone</option>
            <option value={UNASSIGNED}>Unassigned</option>
            {board.members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Due date"
            value={filters.due}
            onChange={(event) => onChange({ due: event.target.value as DueFilter })}
            className={selectClass}
          >
            {DUE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort tasks"
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value as SortKey })}
            className={selectClass}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {active && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <p aria-live="polite" className="flex flex-wrap gap-x-3">
            <span>
              Showing {shown} of {total} tasks.
            </span>
            <span>Drag and drop is paused while a filter or sort is applied.</span>
          </p>
          {/* Lives here (not in the collapsible panel) so it's reachable on phones. */}
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X className="size-4" aria-hidden /> Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}