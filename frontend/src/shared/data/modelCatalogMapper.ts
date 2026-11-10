import type { ModelCatalog, ModelOption } from '../domain/models/ModelCatalog'
import type { ModelCatalogDto, ModelOptionDto } from './modelCatalogDto'

function toModelOption(dto: ModelOptionDto): ModelOption {
  return {
    kind: dto.kind,
    label: dto.label,
    description: dto.description,
    isAvailable: dto.is_available,
  }
}

export function toModelCatalog(dto: ModelCatalogDto): ModelCatalog {
  return { defaultModel: dto.default, models: dto.models.map(toModelOption) }
}
