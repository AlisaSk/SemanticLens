import { describe, expect, it } from 'vitest'
import { buildPoint } from '../../testing/fixtures'
import { buildTopicLabelPositions, createMapProjection } from './mapProjection'

const viewport = { width: 100, height: 50, padding: 10 }

describe('createMapProjection', () => {
  it('fits the points into the padded viewport', () => {
    const points = [buildPoint({ x: -1, y: -1 }), buildPoint({ x: 1, y: 1 })]

    const projection = createMapProjection(points, viewport)

    expect(projection.projectX(-1)).toBe(10)
    expect(projection.projectX(1)).toBe(90)
  })

  it('draws larger y values higher on the screen', () => {
    const points = [buildPoint({ x: 0, y: -1 }), buildPoint({ x: 0, y: 1 })]

    const projection = createMapProjection(points, viewport)

    expect(projection.projectY(1)).toBe(10)
    expect(projection.projectY(-1)).toBe(40)
  })

  it('works with coordinates of any scale', () => {
    const points = [buildPoint({ x: 100, y: 500 }), buildPoint({ x: 300, y: 900 })]

    const projection = createMapProjection(points, viewport)

    expect(projection.projectX(100)).toBe(10)
    expect(projection.projectX(300)).toBe(90)
    expect(projection.projectX(200)).toBe(50)
  })

  it('centers points when all coordinates are equal', () => {
    const projection = createMapProjection([buildPoint({ x: 3, y: 3 })], viewport)

    expect(projection.projectX(3)).toBe(50)
    expect(projection.projectY(3)).toBe(25)
  })

  it('does not fail without points', () => {
    const projection = createMapProjection([], viewport)

    expect(projection.projectX(0)).toBe(50)
  })
})

describe('buildTopicLabelPositions', () => {
  it('puts each label above the horizontal center of its topic', () => {
    const points = [
      buildPoint({ topicId: 0, x: -1, y: 1 }),
      buildPoint({ topicId: 0, x: 0, y: 0 }),
      buildPoint({ topicId: 1, x: 1, y: -1 }),
    ]
    const projection = createMapProjection(points, viewport)

    const labels = buildTopicLabelPositions(points, projection)

    expect(labels.get(0)?.x).toBe(30)
    expect(labels.get(0)?.y).toBeLessThan(projection.projectY(1))
    expect(labels.get(1)?.x).toBe(90)
  })
})
