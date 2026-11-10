import { describe, expect, it } from 'vitest'
import { truncateComment } from './truncateComment'

describe('truncateComment', () => {
  it('keeps short comments unchanged', () => {
    expect(truncateComment('Great camera work', 50)).toBe('Great camera work')
  })

  it('keeps a comment that is exactly the limit', () => {
    expect(truncateComment('12345', 5)).toBe('12345')
  })

  it('cuts long comments and adds an ellipsis', () => {
    expect(truncateComment('abcdefghij', 5)).toBe('abcde…')
  })

  it('does not leave a trailing space before the ellipsis', () => {
    expect(truncateComment('hello world again', 6)).toBe('hello…')
  })

  it('collapses line breaks and repeated spaces', () => {
    expect(truncateComment('first\n\nsecond   third', 50)).toBe('first second third')
  })
})
