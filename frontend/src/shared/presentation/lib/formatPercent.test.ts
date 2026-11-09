import { describe, expect, it } from 'vitest'
import { formatPercent } from './formatPercent'

describe('formatPercent', () => {
  it.each([
    [0.964, '96%'],
    [0, '0%'],
    [1, '100%'],
    [0.005, '1%'],
    [0.004, '0%'],
  ])('formats %s as %s', (score, expected) => {
    expect(formatPercent(score)).toBe(expected)
  })
})
