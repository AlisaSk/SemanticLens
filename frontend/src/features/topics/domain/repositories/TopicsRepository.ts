import type { ModelCatalogSource, ModelKind } from '@/shared/domain/models/ModelCatalog'
import type { TopicDiscovery } from '../entities/TopicDiscovery'

export interface TopicsRepository extends ModelCatalogSource {
  discoverTopics(file: File, model?: ModelKind): Promise<TopicDiscovery>
}
