/** Return a copy of a record without the given keys. */
export function omitKeys<T>(
  record: Record<string, T>,
  keys: string[],
): Record<string, T> {
  const drop = new Set(keys)
  return Object.fromEntries(
    Object.entries(record).filter(([key]) => !drop.has(key)),
  )
}