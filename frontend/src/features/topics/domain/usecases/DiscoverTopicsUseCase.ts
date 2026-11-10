import { ensureCsvFile } from '@/shared/domain/ensureCsvFile'
import type { TopicDiscovery } from '../entities/TopicDiscovery'
import type { ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { TopicsRepository } from '../repositories/TopicsRepository'

export class DiscoverTopicsUseCase {
  constructor(private readonly repository: TopicsRepository) {}

  async execute(file: File | null, model?: ModelKind): Promise<TopicDiscovery> {
    ensureCsvFile(file)
    return this.repository.discoverTopics(file, model)
  }
}
