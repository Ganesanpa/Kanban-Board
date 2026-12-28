import { arrayMove } from '@dnd-kit/sortable'

/** columnId → ordered taskIds. A temporary copy used while a drag is in progress. */
export type Layout = Record<string, string[]>

/** Returns the column that holds `id`, or `id` itself if it is a column. */
export function findColumnId(layout: Layout, id: string): string | undefined {
  if (layout[id]) return id
  return Object.keys(layout).find((columnId) => layout[columnId].includes(id))
}

/**
 * Called while dragging over another column: moves the active task into it.
 * Does nothing when both are in the same column (that case is handled on drop).
 *
 * @param isBelowOver true when the dragged card is past the bottom of the hovered card
 */
export function moveToOverContainer(
  layout: Layout,
  activeId: string,
  overId: string,
  isBelowOver: boolean,
): Layout {
  const from = findColumnId(layout, activeId)
  const to = findColumnId(layout, overId)
  if (!from || !to || from === to) return layout

  const target = layout[to]
  // Hovering the column itself (e.g. an empty one) means "append".
  const index =
    overId === to ? target.length : target.indexOf(overId) + (isBelowOver ? 1 : 0)

  return {
    ...layout,
    [from]: layout[from].filter((id) => id !== activeId),
    [to]: [...target.slice(0, index), activeId, ...target.slice(index)],
  }
}

/** Called on drop: reorders the active task inside its column. */
export function reorderInColumn(
  layout: Layout,
  activeId: string,
  overId: string,
): Layout {
  const columnId = findColumnId(layout, activeId)
  if (!columnId || columnId !== findColumnId(layout, overId)) return layout

  const items = layout[columnId]
  const oldIndex = items.indexOf(activeId)
  const newIndex = overId === columnId ? items.length - 1 : items.indexOf(overId)
  if (oldIndex === newIndex) return layout

  return { ...layout, [columnId]: arrayMove(items, oldIndex, newIndex) }
}