import type { TopicPoint } from '../../domain/entities/TopicDiscovery'

export interface MapViewport {
  width: number
  height: number
  padding: number
}

export interface MapProjection {
  projectX(x: number): number
  projectY(y: number): number
}

export interface LabelPosition {
  x: number
  y: number
}

const LABEL_OFFSET = 10

function createAxisProjection(values: number[], start: number, end: number) {
  const min = Math.min(...values)
  const range = Math.max(...values) - min
  if (values.length === 0 || range === 0) return () => (start + end) / 2
  return (value: number) => start + ((value - min) / range) * (end - start)
}

/** Fits points of any scale into the viewport; larger y values are drawn higher. */
export function createMapProjection(
  points: readonly Pick<TopicPoint, 'x' | 'y'>[],
  viewport: MapViewport,
): MapProjection {
  const { width, height, padding } = viewport
  return {
    projectX: createAxisProjection(
      points.map((point) => point.x),
      padding,
      width - padding,
    ),
    projectY: createAxisProjection(
      points.map((point) => point.y),
      height - padding,
      padding,
    ),
  }
}

function groupByTopic(points: readonly TopicPoint[]): Map<number, TopicPoint[]> {
  const groups = new Map<number, TopicPoint[]>()
  for (const point of points) {
    groups.set(point.topicId, [...(groups.get(point.topicId) ?? []), point])
  }
  return groups
}

/** Places each topic label above the horizontal center of the topic's points. */
export function buildTopicLabelPositions(
  points: readonly TopicPoint[],
  projection: MapProjection,
): Map<number, LabelPosition> {
  const positions = new Map<number, LabelPosition>()
  for (const [topicId, topicPoints] of groupByTopic(points)) {
    const xs = topicPoints.map((point) => projection.projectX(point.x))
    const ys = topicPoints.map((point) => projection.projectY(point.y))
    const centerX = xs.reduce((sum, value) => sum + value, 0) / xs.length
    positions.set(topicId, { x: centerX, y: Math.min(...ys) - LABEL_OFFSET })
  }
  return positions
}
