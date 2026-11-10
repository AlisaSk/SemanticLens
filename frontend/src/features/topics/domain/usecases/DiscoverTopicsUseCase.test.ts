import { describe, expect, it } from 'vitest'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { buildCsvFile } from '@/test/buildCsvFile'
import { TopicModelKind } from '../entities/TopicModelKind'
import { buildDiscovery, buildFakeTopicsRepository } from '../../testing/fixtures'
import { DiscoverTopicsUseCase } from './DiscoverTopicsUseCase'

describe('DiscoverTopicsUseCase', () => {
  it('sends the CSV file to the repository and returns the discovery', async () => {
    const discovery = buildDiscovery()
    const repository = buildFakeTopicsRepository()
    repository.discoverTopics.mockResolvedValue(discovery)
    const file = buildCsvFile()

    const result = await new DiscoverTopicsUseCase(repository).execute(file)

    expect(result).toBe(discovery)
    expect(repository.discoverTopics).toHaveBeenCalledWith(file, undefined)
  })

  it('passes the selected model to the repository', async () => {
    const repository = buildFakeTopicsRepository()
    const file = buildCsvFile()

    await new DiscoverTopicsUseCase(repository).execute(file, TopicModelKind.Mock)

    expect(repository.discoverTopics).toHaveBeenCalledWith(file, TopicModelKind.Mock)
  })

  it.each([
    ['a missing file', null],
    ['a file that is not CSV', buildCsvFile('x', 'notes.txt')],
    ['an empty file', buildCsvFile('', 'empty.csv')],
  ])('rejects %s without calling the backend', async (_name, file) => {
    const repository = buildFakeTopicsRepository()

    const attempt = new DiscoverTopicsUseCase(repository).execute(file)

    await expect(attempt).rejects.toMatchObject({ code: ErrorCode.InvalidFile })
    expect(repository.discoverTopics).not.toHaveBeenCalled()
  })
})
