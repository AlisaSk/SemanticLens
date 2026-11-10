import type { ApiClient } from '@/core/http/ApiClient'
import type { TopicDiscovery } from '../domain/entities/TopicDiscovery'
import type { TopicModelKind } from '../domain/entities/TopicModelKind'
import type { TopicsRepository } from '../domain/repositories/TopicsRepository'
import type { DiscoverTopicsResponseDto } from './dto'
import { toTopicDiscovery } from './topicsMapper'

export class TopicsApiRepository implements TopicsRepository {
  constructor(private readonly client: ApiClient) {}

  async discoverTopics(file: File, model?: TopicModelKind): Promise<TopicDiscovery> {
    const form = new FormData()
    form.append('file', file)
    if (model) form.append('model', model)
    const dto = await this.client.postForm<DiscoverTopicsResponseDto>('/topics/discover', form)
    return toTopicDiscovery(dto)
  }
}
