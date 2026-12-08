import { useMemo } from 'react'
import type { TopicDiscovery, TopicPoint } from '../../domain/entities/TopicDiscovery'
import { useMapHover } from '../hooks/useMapHover'
import {
  buildTopicLabelPositions,
  createMapProjection,
  type LabelPosition,
  type MapProjection,
  type MapViewport,
} from '../lib/mapProjection'
import { topicColor } from '../topicColors'
import { MapTooltip } from './MapTooltip'

const VIEWPORT: MapViewport = { width: 640, height: 360, padding: 44 }
const POINT_RADIUS = 4
const HOVERED_POINT_RADIUS = 6
const SELECTED_POINT_RADIUS = 7

interface MapPointsProps {
  points: readonly TopicPoint[]
  projection: MapProjection
  selectedTopicId: number | null
  selectedRow: number | null
  hoveredRow: number | null
  onSelectPoint: (point: TopicPoint) => void
  onHoverPoint: (point: TopicPoint, element: Element) => void
  onLeavePoint: () => void
}

function pointRadius(row: number, selectedRow: number | null, hoveredRow: number | null): number {
  if (row === selectedRow) return SELECTED_POINT_RADIUS
  return row === hoveredRow ? HOVERED_POINT_RADIUS : POINT_RADIUS
}

function MapPoints({
  points,
  projection,
  selectedTopicId,
  selectedRow,
  hoveredRow,
  onSelectPoint,
  onHoverPoint,
  onLeavePoint,
}: MapPointsProps) {
  return points.map((point) => {
    const isDimmed = selectedTopicId !== null && point.topicId !== selectedTopicId
    return (
      <circle
        key={point.row}
        data-testid={`map-point-${point.row}`}
        cx={projection.projectX(point.x)}
        cy={projection.projectY(point.y)}
        r={pointRadius(point.row, selectedRow, hoveredRow)}
        style={{ fill: topicColor(point.topicId) }}
        className={isDimmed ? 'map-point map-point-dimmed' : 'map-point'}
        onClick={() => onSelectPoint(point)}
        onMouseEnter={(event) => onHoverPoint(point, event.currentTarget)}
        onMouseLeave={onLeavePoint}
      />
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
  const { wrapperRef, hovered, showTooltip, hideTooltip } = useMapHover()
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
    <div ref={wrapperRef} className="topic-map-wrapper">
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
          hoveredRow={hovered?.point.row ?? null}
          onSelectPoint={onSelectPoint}
          onHoverPoint={showTooltip}
          onLeavePoint={hideTooltip}
        />
        <MapLabels
          topics={discovery.topics}
          positions={labelPositions}
          onSelectTopic={onSelectTopic}
        />
      </svg>
      {hovered && (
        <MapTooltip
          hovered={hovered}
          topic={discovery.topics.find((topic) => topic.id === hovered.point.topicId)}
        />
      )}
    </div>
  )
}
