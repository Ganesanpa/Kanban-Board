import { useBoardStore } from './boardStore'
import { findIntegrityIssues } from './integrity'

/** Development only: reports corrupted state at the moment an action causes it. */
export function installDevGuards() {
  if (!import.meta.env.DEV) return

  useBoardStore.subscribe((state) => {
    const issues = findIntegrityIssues(state)
    if (issues.length > 0) {
      console.error('Board store integrity issues:', issues)
    }
  })
}