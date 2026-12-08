import { describe, expect, it, vi } from 'vitest'
import { buildModelCatalog } from '@/test/buildModelCatalog'
import { ListModelsUseCase } from './ListModelsUseCase'

describe('ListModelsUseCase', () => {
  it('returns the catalog of the source', async () => {
    const catalog = buildModelCatalog()
    const source = { listModels: vi.fn().mockResolvedValue(catalog) }

    expect(await new ListModelsUseCase(source).execute()).toBe(catalog)
  })
})
