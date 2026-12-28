import { describe, expect, it } from 'vitest'
import { addDaysISO } from './date'

describe('addDaysISO', () => {
  it('adds days within a month', () => {
    expect(addDaysISO('2026-11-12', 7)).toBe('2026-11-19')
  })

  it('rolls over months and years', () => {
    expect(addDaysISO('2026-12-28', 7)).toBe('2027-01-04')
  })
})