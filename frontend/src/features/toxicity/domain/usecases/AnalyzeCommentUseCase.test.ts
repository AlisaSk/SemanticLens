import { describe, expect, it } from 'vitest'
import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { ToxicityModelKind } from '../entities/ToxicityModelKind'
import { buildCommentResult, buildFakeRepository } from '../../testing/fixtures'
import { AnalyzeCommentUseCase } from './AnalyzeCommentUseCase'

describe('AnalyzeCommentUseCase', () => {
  it('returns the analysis from the repository', async () => {
    const result = buildCommentResult()
    const repository = buildFakeRepository()
    repository.analyzeComment.mockResolvedValue(result)

    const analysis = await new AnalyzeCommentUseCase(repository).execute('You are an idiot')

    expect(analysis).toBe(result)
    expect(repository.analyzeComment).toHaveBeenCalledWith('You are an idiot', undefined)
  })

  it('passes the selected model to the repository', async () => {
    const repository = buildFakeRepository()

    await new AnalyzeCommentUseCase(repository).execute('hello', ToxicityModelKind.Dummy)

    expect(repository.analyzeComment).toHaveBeenCalledWith('hello', ToxicityModelKind.Dummy)
  })

  it.each(['', '   ', '\n\t'])(
    'rejects blank text %j without calling the backend',
    async (text) => {
      const repository = buildFakeRepository()

      const attempt = new AnalyzeCommentUseCase(repository).execute(text)

      await expect(attempt).rejects.toMatchObject({ code: ErrorCode.EmptyComment })
      await expect(attempt).rejects.toBeInstanceOf(AppError)
      expect(repository.analyzeComment).not.toHaveBeenCalled()
    },
  )
})
