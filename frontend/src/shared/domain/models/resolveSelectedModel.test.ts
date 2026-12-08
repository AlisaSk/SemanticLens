import { describe, expect, it } from 'vitest'
import { buildModelCatalog } from '@/test/buildModelCatalog'
import { resolveSelectedModel } from './resolveSelectedModel'

describe('resolveSelectedModel', () => {
  it('uses the model chosen by the user when it is available', () => {
    expect(resolveSelectedModel('dummy', buildModelCatalog())).toBe('dummy')
  })

  it('falls back to the default when nothing was chosen', () => {
    expect(resolveSelectedModel(null, buildModelCatalog())).toBe('mock')
  })

  it('falls back to the default when the chosen model is only planned', () => {
    expect(resolveSelectedModel('distilbert', buildModelCatalog())).toBe('mock')
  })

  it('falls back to the default when the chosen model is unknown', () => {
    expect(resolveSelectedModel('gone', buildModelCatalog())).toBe('mock')
  })

  it('returns nothing while the catalog is not loaded', () => {
    expect(resolveSelectedModel('dummy', null)).toBeUndefined()
  })
})
