import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'
import { storage } from './storage'

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

const quotaError = () => {
  throw new DOMException('Quota exceeded', 'QuotaExceededError')
}

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reads, writes and removes values', () => {
    storage.setItem('k', 'v')
    expect(storage.getItem('k')).toBe('v')
    storage.removeItem('k')
    expect(storage.getItem('k')).toBeNull()
  })

  it('returns null instead of throwing when reading fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(storage.getItem('k')).toBeNull()
  })

  it('warns once per failure streak, and again after recovering', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(quotaError)

    storage.setItem('k', 'v')
    storage.setItem('k', 'v')
    expect(toast.error).toHaveBeenCalledTimes(1)

    failing.mockRestore()
    storage.setItem('k', 'v') // succeeds, so the next failure should warn again

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(quotaError)
    storage.setItem('k', 'v')
    expect(toast.error).toHaveBeenCalledTimes(2)
  })
})