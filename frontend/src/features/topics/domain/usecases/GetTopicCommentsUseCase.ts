import type { TopicDiscovery, TopicPoint } from '../entities/TopicDiscovery'

export class GetTopicCommentsUseCase {
  execute(discovery: TopicDiscovery, topicId: number): TopicPoint[] {
    return discovery.points
      .filter((point) => point.topicId === topicId)
      .sort((first, second) => first.row - second.row)
  }
}
