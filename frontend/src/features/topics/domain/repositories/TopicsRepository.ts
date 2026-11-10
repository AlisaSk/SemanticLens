import type { TopicDiscovery } from '../entities/TopicDiscovery'
import type { TopicModelKind } from '../entities/TopicModelKind'

export interface TopicsRepository {
  discoverTopics(file: File, model?: TopicModelKind): Promise<TopicDiscovery>
}
