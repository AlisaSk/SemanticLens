import { describe, expect, it } from 'vitest'
import { TopicModelKind } from '../domain/entities/TopicModelKind'
import type { DiscoverTopicsResponseDto } from './dto'
import { toTopicDiscovery } from './topicsMapper'

const dto: DiscoverTopicsResponseDto = {
  model: 'mock',
  total: 2,
  topics: [{ id: 0, label: 'Video Quality', keywords: ['camera'], comment_count: 2, share: 1 }],
  points: [
    { row: 1, text: 'nice camera', topic_id: 0, x: -0.4, y: 0.6 },
    { row: 2, text: 'clean audio', topic_id: 0, x: -0.5, y: 0.5 },
  ],
}

describe('toTopicDiscovery', () => {
  it('maps the response to camelCase entities', () => {
    expect(toTopicDiscovery(dto)).toEqual({
      model: TopicModelKind.Mock,
      total: 2,
      topics: [{ id: 0, label: 'Video Quality', keywords: ['camera'], commentCount: 2, share: 1 }],
      points: [
        { row: 1, text: 'nice camera', topicId: 0, x: -0.4, y: 0.6 },
        { row: 2, text: 'clean audio', topicId: 0, x: -0.5, y: 0.5 },
      ],
    })
  })

  it('rejects an unknown model', () => {
    expect(() => toTopicDiscovery({ ...dto, model: 'gpt' })).toThrowError(
      expect.objectContaining({ code: 'unexpected_response' }),
    )
  })
})
