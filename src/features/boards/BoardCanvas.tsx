import { useCallback, useRef, useState } from 'react'
import {
  closestCenter,

  DndContext,
  DragOverlay,
  getFirstCollision,
  
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { TaskCard } from '@/features/tasks/TaskCard'
import { useBoardStore } from '@/stores/boardStore'
import type { Board } from '@/types'
import { AddColumn } from './AddColumn'
import { BoardColumn } from './BoardColumn'
import { announcements, screenReaderInstructions } from './announcements'
import {
  findColumnId,
  moveToOverContainer,
  reorderInColumn,
  type Layout,
} from './dnd'

import { cn } from '@/lib/utils'

interface DragState {
  activeId: string
  /** Temporary column → taskIds map. Only written to the store on drop. */
  layout: Layout
}

function buildLayout(board: Board): Layout {
  const { columns } = useBoardStore.getState()
  return Object.fromEntries(
    board.columnIds.map((id) => [id, columns[id]?.taskIds ?? []]),
  )
}

export function BoardCanvas({
  board,
  visible,
}: {
  board: Board
  /** Filtered and sorted task ids per column, or null when the board is unfiltered. */
  visible: Layout | null
}) {
  const moveTask = useBoardStore((s) => s.moveTask)
  const [drag, setDrag] = useState<DragState | null>(null)
  const lastOverId = useRef<UniqueIdentifier | null>(null)

  const sensors = useSensors(
    // A small movement threshold keeps plain clicks working (task modal, Phase 7).
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Press and hold to drag, so a quick swipe still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
 useSensor(KeyboardSensor, {
  coordinateGetter: sortableKeyboardCoordinates,
  keyboardCodes: {
    start: ['Space'],
    cancel: ['Escape'],
    end: ['Space'],
  },
}),
  )

  const layout = drag?.layout

  /**
   * 1. Find what is under the pointer (or overlapping, for keyboard drags).
   * 2. If that is a column with cards, redirect to its closest card, so the gaps
   *    between cards don't make the card jump to the end of the column.
   * 3. With no hit, reuse the last target to avoid flicker.
   */
  const collisionDetection = useCallback<CollisionDetection>(
    (args) => {
      const pointerHits = pointerWithin(args)
      const hits = pointerHits.length > 0 ? pointerHits : rectIntersection(args)
      let overId: UniqueIdentifier | null = getFirstCollision(hits, 'id')

      if (overId !== null) {
        const columnItems = layout?.[String(overId)]
        if (columnItems && columnItems.length > 0) {
          const closest = closestCenter({
            ...args,
            droppableContainers: args.droppableContainers.filter(
              (container) =>
                container.id !== overId &&
                columnItems.includes(String(container.id)),
            ),
          })
          overId = closest[0]?.id ?? overId
        }
        lastOverId.current = overId
        return [{ id: overId }]
      }

      return lastOverId.current ? [{ id: lastOverId.current }] : []
    },
    [layout],
  )

  function handleDragStart({ active }: DragStartEvent) {
    lastOverId.current = null
    setDrag({ activeId: String(active.id), layout: buildLayout(board) })
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    const activeRect = active.rect.current.translated
    const isBelowOver =
      !!activeRect && activeRect.top > over.rect.top + over.rect.height

    setDrag((prev) => {
      if (!prev) return prev
      const next = moveToOverContainer(
        prev.layout,
        prev.activeId,
        String(over.id),
        isBelowOver,
      )
      return next === prev.layout ? prev : { ...prev, layout: next }
    })
  }

  function handleDragEnd({ over }: DragEndEvent) {
    lastOverId.current = null
    const current = drag
    setDrag(null)
    if (!current) return

    const finalLayout = over
      ? reorderInColumn(current.layout, current.activeId, String(over.id))
      : current.layout

    const columnId = findColumnId(finalLayout, current.activeId)
    if (!columnId) return

    // One store write per drop. It is a no-op if the card ended up where it began.
    moveTask(
      current.activeId,
      columnId,
      finalLayout[columnId].indexOf(current.activeId),
    )
  }

  function handleDragCancel() {
    // The preview was never written to the store, so discarding it is the undo.
    lastOverId.current = null
    setDrag(null)
  }

  const activeColumnId = drag
    ? findColumnId(drag.layout, drag.activeId)
    : undefined
  const activeIsDone = useBoardStore((s) =>
    activeColumnId ? (s.columns[activeColumnId]?.isDone ?? false) : false,
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      // Columns change size while cards move, so keep measuring drop targets.
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      accessibility={{ announcements, screenReaderInstructions }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      {/* Columns are direct children, so `max-h-full` resolves against this scroller. */}
            <div
        className={cn(
          'flex min-h-0 flex-1 items-start gap-4 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8',
          // Snap only on phones, and never while dragging (it fights auto-scroll).
          !drag && 'scroll-px-4 max-sm:snap-x max-sm:snap-mandatory',
        )}
      >
        {board.columnIds.map((columnId) => (
          <BoardColumn
            key={columnId}
            columnId={columnId}
            labels={board.labels}
            members={board.members}
                        taskIds={drag?.layout[columnId] ?? visible?.[columnId]}
            filtered={visible !== null}
          />
        ))}
        <AddColumn boardId={board.id} />
      </div>

      <DragOverlay>
        {drag ? (
          <div className="rotate-2 cursor-grabbing rounded-lg shadow-pop">
            <TaskCard
              taskId={drag.activeId}
              labels={board.labels}
              members={board.members}
              isDone={activeIsDone}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}