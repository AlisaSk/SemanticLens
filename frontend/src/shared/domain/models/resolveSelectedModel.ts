import type { ModelCatalog, ModelKind } from './ModelCatalog'

/** The user's choice if it can still be used, otherwise the server default. */
export function resolveSelectedModel(
  chosenModel: ModelKind | null,
  catalog: ModelCatalog | null,
): ModelKind | undefined {
  if (!catalog) return undefined
  const isChoiceAvailable = catalog.models.some(
    (option) => option.kind === chosenModel && option.isAvailable,
  )
  return isChoiceAvailable && chosenModel ? chosenModel : catalog.defaultModel
}
