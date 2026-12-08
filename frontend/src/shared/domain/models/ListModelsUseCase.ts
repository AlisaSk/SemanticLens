import type { ModelCatalog, ModelCatalogSource } from './ModelCatalog'

export class ListModelsUseCase {
  constructor(private readonly source: ModelCatalogSource) {}

  execute(): Promise<ModelCatalog> {
    return this.source.listModels()
  }
}
