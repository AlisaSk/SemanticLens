import { ensureCsvFile } from '@/shared/domain/ensureCsvFile'
import type { TopicDiscovery } from '../entities/TopicDiscovery'
import type { TopicModelKind } from '../entities/TopicModelKind'
import type { TopicsRepository } from '../repositories/TopicsRepository'

export class DiscoverTopicsUseCase {
  constructor(private readonly repository: TopicsRepository) {}

  async execute(file: File | null, model?: TopicModelKind): Promise<TopicDiscovery> {
    ensureCsvFile(file)
    return this.repository.discoverTopics(file, model)
  }
}
