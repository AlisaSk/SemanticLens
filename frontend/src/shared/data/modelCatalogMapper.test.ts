import { describe, expect, it } from 'vitest'
import { toModelCatalog } from './modelCatalogMapper'

describe('toModelCatalog', () => {
  it('maps the response to camelCase options and keeps the order', () => {
    const catalog = toModelCatalog({
      default: 'mock',
      models: [
        { kind: 'mock', label: 'Mock (demo)', description: 'Demo', is_available: true },
        {
          kind: 'distilbert',
          label: 'DistilBERT',
          description: 'Transformer',
          is_available: false,
        },
      ],
    })

    expect(catalog).toEqual({
      defaultModel: 'mock',
      models: [
        { kind: 'mock', label: 'Mock (demo)', description: 'Demo', isAvailable: true },
        { kind: 'distilbert', label: 'DistilBERT', description: 'Transformer', isAvailable: false },
      ],
    })
  })

  it('accepts model kinds the frontend has never heard of', () => {
    const catalog = toModelCatalog({
      default: 'brand_new',
      models: [{ kind: 'brand_new', label: 'Brand new', description: '', is_available: true }],
    })

    expect(catalog.models[0]?.kind).toBe('brand_new')
  })
})
