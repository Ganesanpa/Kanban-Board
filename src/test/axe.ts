import { configureAxe, toHaveNoViolations } from 'jest-axe'
import { expect } from 'vitest'

expect.extend(toHaveNoViolations)

/**
 * jsdom has no layout or CSS, so color contrast can't be computed here
 * (use Lighthouse for that), and the "region" rule is meant for full pages.
 */
export const axe = configureAxe({
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
  },
})