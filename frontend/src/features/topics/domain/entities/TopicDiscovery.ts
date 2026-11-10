import type { TopicModelKind } from './TopicModelKind'

export interface Topic {
  readonly id: number
  readonly label: string
  readonly keywords: readonly string[]
  readonly commentCount: number
  readonly share: number
}

export interface TopicPoint {
  readonly row: number
  readonly text: string
  readonly topicId: number
  readonly x: number
  readonly y: number
}

export interface TopicDiscovery {
  readonly model: TopicModelKind
  readonly total: number
  readonly topics: readonly Topic[]
  readonly points: readonly TopicPoint[]
}
