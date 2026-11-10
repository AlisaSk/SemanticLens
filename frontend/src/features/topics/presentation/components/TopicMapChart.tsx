import { useMemo } from 'react'
import type { TopicDiscovery, TopicPoint } from '../../domain/entities/TopicDiscovery'
import {
  buildTopicLabelPositions,
  createMapProjection,
  type LabelPosition,
  type MapProjection,
  type MapViewport,
} from '../lib/mapProjection'
import { topicColor } from '../topicColors'

const VIEWPORT: MapViewport = { width: 640, height: 360, padding: 44 }
const POINT_RADIUS = 4
const SELECTED_POINT_RADIUS = 7

interface MapPointsProps {
  points: readonly TopicPoint[]
  projection: MapProjection
  selectedTopicId: number | null
  selectedRow: number | null
  onSelectPoint: (point: TopicPoint) => void
}

function MapPoints({
  points,
  projection,
  selectedTopicId,
  selectedRow,
  onSelectPoint,
}: MapPointsProps) {
  return points.map((point) => {
    const isDimmed = selectedTopicId !== null && point.topicId !== selectedTopicId
    return (
      <circle
        key={point.row}
        data-testid={`map-point-${point.row}`}
        cx={projection.projectX(point.x)}
        cy={projection.projectY(point.y)}
        r={point.row === selectedRow ? SELECTED_POINT_RADIUS : POINT_RADIUS}
        style={{ fill: topicColor(point.topicId) }}
        className={isDimmed ? 'map-point map-point-dimmed' : 'map-point'}
        onClick={() => onSelectPoint(point)}
      >
        <title>{point.text}</title>
      </circle>
    )
  })
}

interface MapLabelsProps {
  topics: TopicDiscovery['topics']
  positions: Map<number, LabelPosition>
  onSelectTopic: (topicId: number) => void
}

function MapLabels({ topics, positions, onSelectTopic }: MapLabelsProps) {
  return topics.map((topic) => {
    const position = positions.get(topic.id)
    if (!position) return null
    return (
      <text
        key={topic.id}
        x={position.x}
        y={position.y}
        textAnchor="middle"
        className="map-label"
        onClick={() => onSelectTopic(topic.id)}
      >
        {topic.label}
      </text>
    )
  })
}

interface TopicMapChartProps {
  discovery: TopicDiscovery
  selectedTopicId: number | null
  selectedRow: number | null
  onSelectPoint: (point: TopicPoint) => void
  onSelectTopic: (topicId: number) => void
}

export function TopicMapChart({
  discovery,
  selectedTopicId,
  selectedRow,
  onSelectPoint,
  onSelectTopic,
}: TopicMapChartProps) {
  const projection = useMemo(
    () => createMapProjection(discovery.points, VIEWPORT),
    [discovery.points],
  )
  const labelPositions = useMemo(
    () => buildTopicLabelPositions(discovery.points, projection),
    [discovery.points, projection],
  )
  const { width, height } = VIEWPORT

  return (
    <svg
      role="group"
      aria-label="Topic map"
      viewBox={`0 0 ${width} ${height}`}
      className="topic-map"
    >
      <line className="map-grid" x1={width / 2} x2={width / 2} y1={0} y2={height} />
      <line className="map-grid" x1={0} x2={width} y1={height / 2} y2={height / 2} />
      <MapPoints
        points={discovery.points}
        projection={projection}
        selectedTopicId={selectedTopicId}
        selectedRow={selectedRow}
        onSelectPoint={onSelectPoint}
      />
      <MapLabels
        topics={discovery.topics}
        positions={labelPositions}
        onSelectTopic={onSelectTopic}
      />
    </svg>
  )
}
