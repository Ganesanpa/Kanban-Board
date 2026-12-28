import { describe, expect, it } from 'vitest'
import { getDueState } from './due'

const TODAY = '2026-11-12'

describe('getDueState', () => {
  it('is "completed" for finished tasks, whatever the date', () => {
    expect(getDueState('2026-01-01', true, TODAY)).toBe('completed')
  })

  it('flags past dates as overdue', () => {
    expect(getDueState('2026-11-11', false, TODAY)).toBe('overdue')
  })

  it('distinguishes today from upcoming', () => {
    expect(getDueState('2026-11-12', false, TODAY)).toBe('today')
    expect(getDueState('2026-11-13', false, TODAY)).toBe('upcoming')
  })
})