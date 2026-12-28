import type { CSSProperties } from 'react'

/**
 * Chip colors for a label. The text is the label color mixed with the current
 * foreground, which darkens it on light backgrounds and lightens it on dark
 * ones, so contrast holds in both themes without per-theme colors.
 */
export function labelChipStyle(color: string): CSSProperties {
  return {
    color: `color-mix(in oklab, ${color} 65%, var(--foreground))`,
    backgroundColor: `color-mix(in oklab, ${color} 15%, transparent)`,
  }
}