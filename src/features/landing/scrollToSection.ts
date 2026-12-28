import type { MouseEvent } from 'react'

/**
 * Smooth-scrolls to a section on the same page and moves focus there, so
 * keyboard and screen-reader users land in the right place. Honors
 * "reduce motion". If the section doesn't exist, the browser's default
 * anchor behavior runs instead.
 */
export function scrollToSection(event: MouseEvent<HTMLElement>, id: string) {
  const target = document.getElementById(id)
  if (!target) return

  event.preventDefault()
  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  target.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
  target.focus({ preventScroll: true })
}