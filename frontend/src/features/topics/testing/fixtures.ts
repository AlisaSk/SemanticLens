import { vi } from 'vitest'
import { buildModelCatalog } from '@/test/buildModelCatalog'
import type { Topic, TopicDiscovery, TopicPoint } from '../domain/entities/TopicDiscovery'
import type { TopicsRepository } from '../domain/repositories/TopicsRepository'

export const VIDEO_TOPIC_ID = 0
export const PRICE_TOPIC_ID = 1
export const NEGATIVE_TOPIC_ID = 2
export const CONTENT_TOPIC_ID = 3

export function buildTopic(overrides: Partial<Topic> = {}): Topic {
  return {
    id: VIDEO_TOPIC_ID,
    label: 'Video Quality',
    keywords: ['camera', 'sound', 'editing'],
    commentCount: 3,
    share: 0.375,
    ...overrides,
  }
}

export function buildPoint(overrides: Partial<TopicPoint> = {}): TopicPoint {
  return {
    row: 1,
    text: 'Great camera work',
    topicId: VIDEO_TOPIC_ID,
    x: -0.5,
    y: 0.5,
    ...overrides,
  }
}

export function buildDiscovery(): TopicDiscovery {
  return {
    model: 'mock',
    total: 8,
    topics: [
      buildTopic(),
      buildTopic({
        id: PRICE_TOPIC_ID,
        label: 'Price Discussion',
        keywords: ['price', 'value', 'cost'],
        commentCount: 2,
        share: 0.25,
      }),
      buildTopic({
        id: NEGATIVE_TOPIC_ID,
        label: 'Negative Reactions',
        keywords: ['criticism', 'complaints'],
        commentCount: 2,
        share: 0.25,
      }),
      buildTopic({
        id: CONTENT_TOPIC_ID,
        label: 'Content Feedback',
        keywords: ['suggestions', 'requests'],
        commentCount: 1,
        share: 0.125,
      }),
    ],
    points: [
      buildPoint({ row: 1, text: 'Great camera work' }),
      buildPoint({ row: 2, text: 'Too expensive', topicId: PRICE_TOPIC_ID, x: 0.5, y: 0.5 }),
      buildPoint({
        row: 3,
        text: 'Terrible and boring',
        topicId: NEGATIVE_TOPIC_ID,
        x: -0.5,
        y: -0.5,
      }),
      buildPoint({
        row: 4,
        text: 'Please make a part 2',
        topicId: CONTENT_TOPIC_ID,
        x: 0.5,
        y: -0.5,
      }),
      buildPoint({ row: 5, text: 'Clean audio', x: -0.4, y: 0.6 }),
      buildPoint({ row: 6, text: 'Stunning footage', x: -0.6, y: 0.4 }),
      buildPoint({ row: 7, text: 'Worth the money', topicId: PRICE_TOPIC_ID, x: 0.4, y: 0.6 }),
      buildPoint({ row: 8, text: 'Total waste', topicId: NEGATIVE_TOPIC_ID, x: -0.4, y: -0.6 }),
    ],
  }
}

export function buildFakeTopicsRepository(
  overrides: Partial<TopicsRepository> = {},
): { [Key in keyof TopicsRepository]: ReturnType<typeof vi.fn> } & TopicsRepository {
  return {
    discoverTopics: vi.fn().mockResolvedValue(buildDiscovery()),
    listModels: vi.fn().mockResolvedValue(buildModelCatalog()),
    ...overrides,
  } as never
}
