export interface ModelOptionDto {
  kind: string
  label: string
  description: string
  is_available: boolean
}

export interface ModelCatalogDto {
  default: string
  models: ModelOptionDto[]
}
