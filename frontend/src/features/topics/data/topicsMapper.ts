import type { Topic, TopicDiscovery, TopicPoint } from '../domain/entities/TopicDiscovery'
import type { DiscoverTopicsResponseDto, TopicDto, TopicPointDto } from './dto'

function toTopic(dto: TopicDto): Topic {
  return {
    id: dto.id,
    label: dto.label,
    keywords: dto.keywords,
    commentCount: dto.comment_count,
    share: dto.share,
  }
}

function toPoint(dto: TopicPointDto): TopicPoint {
  return { row: dto.row, text: dto.text, topicId: dto.topic_id, x: dto.x, y: dto.y }
}

export function toTopicDiscovery(dto: DiscoverTopicsResponseDto): TopicDiscovery {
  return {
    model: dto.model,
    total: dto.total,
    topics: dto.topics.map(toTopic),
    points: dto.points.map(toPoint),
  }
}
