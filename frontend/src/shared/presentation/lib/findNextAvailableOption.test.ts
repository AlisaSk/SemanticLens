import { describe, expect, it } from 'vitest'
import { buildModelCatalog } from '@/test/buildModelCatalog'
import { findNextAvailableIndex } from './findNextAvailableOption'

const options = [
  ...buildModelCatalog().models,
  { kind: 'last', label: 'Last', description: '', isAvailable: true },
]
// indexes: 0 mock (available), 1 dummy (available), 2 distilbert (planned), 3 last (available)

describe('findNextAvailableIndex', () => {
  it('moves to the next available option', () => {
    expect(findNextAvailableIndex(options, 0, 1)).toBe(1)
  })

  it('skips planned options', () => {
    expect(findNextAvailableIndex(options, 1, 1)).toBe(3)
    expect(findNextAvailableIndex(options, 3, -1)).toBe(1)
  })

  it('stays where it is at the ends of the list', () => {
    expect(findNextAvailableIndex(options, 3, 1)).toBe(3)
    expect(findNextAvailableIndex(options, 0, -1)).toBe(0)
  })

  it('finds the first and the last available option from outside the list', () => {
    expect(findNextAvailableIndex(options, -1, 1)).toBe(0)
    expect(findNextAvailableIndex(options, options.length, -1)).toBe(3)
  })

  it('returns -1 when nothing is available', () => {
    const planned = [{ kind: 'x', label: 'X', description: '', isAvailable: false }]

    expect(findNextAvailableIndex(planned, -1, 1)).toBe(-1)
  })
})
