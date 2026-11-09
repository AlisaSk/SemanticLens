import { describe, expect, it } from 'vitest'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { buildBatch, buildCsvFile, buildFakeRepository } from '../../testing/fixtures'
import { AnalyzeBatchUseCase } from './AnalyzeBatchUseCase'

describe('AnalyzeBatchUseCase', () => {
  it('sends a CSV file to the repository and returns the analysis', async () => {
    const batch = buildBatch()
    const repository = buildFakeRepository()
    repository.analyzeBatch.mockResolvedValue(batch)
    const file = buildCsvFile()

    const analysis = await new AnalyzeBatchUseCase(repository).execute(file)

    expect(analysis).toBe(batch)
    expect(repository.analyzeBatch).toHaveBeenCalledWith(file, undefined)
  })

  it('rejects a missing file', async () => {
    const repository = buildFakeRepository()

    const attempt = new AnalyzeBatchUseCase(repository).execute(null)

    await expect(attempt).rejects.toMatchObject({ code: ErrorCode.InvalidFile })
    expect(repository.analyzeBatch).not.toHaveBeenCalled()
  })

  it('rejects files that are not CSV', async () => {
    const repository = buildFakeRepository()

    const attempt = new AnalyzeBatchUseCase(repository).execute(buildCsvFile('x', 'notes.txt'))

    await expect(attempt).rejects.toMatchObject({ code: ErrorCode.InvalidFile })
    expect(repository.analyzeBatch).not.toHaveBeenCalled()
  })

  it('rejects empty files', async () => {
    const repository = buildFakeRepository()

    const attempt = new AnalyzeBatchUseCase(repository).execute(buildCsvFile('', 'empty.csv'))

    await expect(attempt).rejects.toMatchObject({ code: ErrorCode.InvalidFile })
  })

  it('accepts an upper-case extension', async () => {
    const repository = buildFakeRepository()

    await new AnalyzeBatchUseCase(repository).execute(buildCsvFile('comment_text\na', 'DATA.CSV'))

    expect(repository.analyzeBatch).toHaveBeenCalled()
  })
})
