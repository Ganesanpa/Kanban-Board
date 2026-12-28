import { describe, expect, it } from 'vitest'
import { getInitials } from './text'

describe('getInitials', () => {
  it('uses the first and last word', () => {
    expect(getInitials('Ganesan P')).toBe('GP')
    expect(getInitials('Mary Jane Watson')).toBe('MW')
  })

  it('handles a single name and empty input', () => {
    expect(getInitials('ganesan')).toBe('G')
    expect(getInitials('   ')).toBe('?')
  })
})