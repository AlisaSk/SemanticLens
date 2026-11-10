import type { ModelCatalog } from '@/shared/domain/models/ModelCatalog'

export function buildModelCatalog(): ModelCatalog {
  return {
    defaultModel: 'mock',
    models: [
      { kind: 'mock', label: 'Mock (demo)', description: 'Demo model', isAvailable: true },
      { kind: 'dummy', label: 'Dummy baseline', description: 'Baseline', isAvailable: true },
      {
        kind: 'distilbert',
        label: 'DistilBERT (fine-tuned)',
        description: 'Transformer model',
        isAvailable: false,
      },
    ],
  }
}
