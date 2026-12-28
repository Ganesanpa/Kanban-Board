/** Shared look for text inputs and textareas. */
export const controlStyles =
  'w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground shadow-sm ' +
  // Touch: 44px tall, and 16px text so iOS Safari doesn't zoom in on focus.
  'coarse:min-h-11 coarse:text-base ' +
  'placeholder:text-muted-foreground transition-colors ' +
  'focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 ' +
  'aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/20 ' +
  'disabled:cursor-not-allowed disabled:opacity-50'
/** Build the aria-describedby value so screen readers announce hints and errors. */
export function describedBy(
  id: string,
  error?: string,
  hint?: string,
): string | undefined {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}