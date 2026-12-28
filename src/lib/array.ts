/** Returns a copy of `items` with `item` inserted at `index` (clamped to the valid range). */
export function insertAt<T>(items: T[], index: number, item: T): T[] {
  const at = Math.min(Math.max(index, 0), items.length)
  return [...items.slice(0, at), item, ...items.slice(at)]
}