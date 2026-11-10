import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import type { Topic, TopicDiscovery, TopicPoint } from '../domain/entities/TopicDiscovery'
import { TopicModelKind } from '../domain/entities/TopicModelKind'
import type { DiscoverTopicsResponseDto, TopicDto, TopicPointDto } from './dto'

const KNOWN_MODELS = new Set<string>(Object.values(TopicModelKind))

function toModelKind(value: string): TopicModelKind {
  if (KNOWN_MODELS.has(value)) return value as TopicModelKind
  throw new AppError(
    ErrorCode.UnexpectedResponse,
    `The server returned an unknown model: ${value}.`,
  )
}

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
    model: toModelKind(dto.model),
    total: dto.total,
    topics: dto.topics.map(toTopic),
    points: dto.points.map(toPoint),
  }
}
