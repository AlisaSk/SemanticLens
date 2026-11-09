import type { ToxicityModelKind } from './ToxicityModelKind'

export interface ModelCatalog {
  readonly defaultModel: ToxicityModelKind
  readonly availableModels: readonly ToxicityModelKind[]
}
