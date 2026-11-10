import { describe, expect, it } from 'vitest'
import { buildDiscovery, PRICE_TOPIC_ID, VIDEO_TOPIC_ID } from '../../testing/fixtures'
import { GetTopicCommentsUseCase } from './GetTopicCommentsUseCase'

describe('GetTopicCommentsUseCase', () => {
  const useCase = new GetTopicCommentsUseCase()

  it('returns the comments of one topic ordered by row', () => {
    const discovery = buildDiscovery()
    const shuffled = { ...discovery, points: [...discovery.points].reverse() }

    const points = useCase.execute(shuffled, VIDEO_TOPIC_ID)

    expect(points.map((point) => point.row)).toEqual([1, 5, 6])
  })

  it('does not return comments of other topics', () => {
    const texts = useCase.execute(buildDiscovery(), PRICE_TOPIC_ID).map((point) => point.text)

    expect(texts).toEqual(['Too expensive', 'Worth the money'])
  })

  it('returns an empty list for an unknown topic', () => {
    expect(useCase.execute(buildDiscovery(), 99)).toEqual([])
  })
})
