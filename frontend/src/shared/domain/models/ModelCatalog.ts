/** Model ids come from the backend, so new models need no frontend change. */
export type ModelKind = string

export interface ModelOption {
  readonly kind: ModelKind
  readonly label: string
  readonly description: string
  /** False for planned models that cannot be used yet. */
  readonly isAvailable: boolean
}

export interface ModelCatalog {
  readonly defaultModel: ModelKind
  readonly models: readonly ModelOption[]
}

export interface ModelCatalogSource {
  listModels(): Promise<ModelCatalog>
}
