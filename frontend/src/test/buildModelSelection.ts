import { vi } from 'vitest'
import type { ModelSelection } from '@/shared/presentation/hooks/useModelSelection'
import { buildModelCatalog } from './buildModelCatalog'

export function buildModelSelection(overrides: Partial<ModelSelection> = {}) {
  return {
    options: buildModelCatalog().models,
    selectedModel: 'mock',
    isLoading: false,
    hasFailed: false,
    select: vi.fn(),
    ...overrides,
  } satisfies ModelSelection
}
