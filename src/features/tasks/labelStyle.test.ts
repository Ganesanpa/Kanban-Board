import { describe, expect, it } from 'vitest'
import { labelChipStyle } from './labelStyle'

describe('labelChipStyle', () => {
  it('derives text and background colors from the label color', () => {
    const style = labelChipStyle('#10b981')
    expect(style.color).toContain('#10b981')
    expect(style.color).toContain('var(--foreground)')
    expect(style.backgroundColor).toContain('#10b981')
  })
})