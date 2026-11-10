import type { ApiClient } from '@/core/http/ApiClient'
import type { ModelCatalogDto } from '@/shared/data/modelCatalogDto'
import { toModelCatalog } from '@/shared/data/modelCatalogMapper'
import type { ModelCatalog, ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { TopicDiscovery } from '../domain/entities/TopicDiscovery'
import type { TopicsRepository } from '../domain/repositories/TopicsRepository'
import type { DiscoverTopicsResponseDto } from './dto'
import { toTopicDiscovery } from './topicsMapper'

export class TopicsApiRepository implements TopicsRepository {
  constructor(private readonly client: ApiClient) {}

  async discoverTopics(file: File, model?: ModelKind): Promise<TopicDiscovery> {
    const form = new FormData()
    form.append('file', file)
    if (model) form.append('model', model)
    const dto = await this.client.postForm<DiscoverTopicsResponseDto>('/topics/discover', form)
    return toTopicDiscovery(dto)
  }

  async listModels(): Promise<ModelCatalog> {
    return toModelCatalog(await this.client.get<ModelCatalogDto>('/topics/models'))
  }
}
