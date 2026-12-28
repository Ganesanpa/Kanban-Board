import { describe, expect, it } from 'vitest'
import { insertAt } from './array'

describe('insertAt', () => {
  it('inserts at an index without mutating the input', () => {
    const items = ['a', 'c']
    expect(insertAt(items, 1, 'b')).toEqual(['a', 'b', 'c'])
    expect(items).toEqual(['a', 'c'])
  })

  it('clamps out-of-range indexes', () => {
    expect(insertAt(['a'], 99, 'b')).toEqual(['a', 'b'])
    expect(insertAt(['a'], -5, 'b')).toEqual(['b', 'a'])
  })
})