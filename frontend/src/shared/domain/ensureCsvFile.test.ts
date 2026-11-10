import { describe, expect, it } from 'vitest'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { buildCsvFile } from '@/test/buildCsvFile'
import { ensureCsvFile } from './ensureCsvFile'

describe('ensureCsvFile', () => {
  it('accepts a non-empty CSV file', () => {
    expect(() => ensureCsvFile(buildCsvFile())).not.toThrow()
  })

  it('accepts an upper-case extension', () => {
    expect(() => ensureCsvFile(buildCsvFile('comment_text\na', 'DATA.CSV'))).not.toThrow()
  })

  it('rejects a missing file', () => {
    expect(() => ensureCsvFile(null)).toThrowError(
      expect.objectContaining({
        code: ErrorCode.InvalidFile,
        message: 'Please choose a CSV file first.',
      }),
    )
  })

  it('rejects files that are not CSV', () => {
    expect(() => ensureCsvFile(buildCsvFile('x', 'notes.txt'))).toThrowError(
      expect.objectContaining({ code: ErrorCode.InvalidFile }),
    )
  })

  it('rejects empty files', () => {
    expect(() => ensureCsvFile(buildCsvFile('', 'empty.csv'))).toThrowError(
      expect.objectContaining({ code: ErrorCode.InvalidFile }),
    )
  })
})
