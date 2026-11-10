import type { CSSProperties } from 'react'
import type { Topic } from '../../domain/entities/TopicDiscovery'
import type { HoveredPoint } from '../hooks/useMapHover'
import { truncateComment } from '../lib/truncateComment'
import { topicColor } from '../topicColors'

const MAX_TOOLTIP_CHARACTERS = 90

export function MapTooltip({
  hovered,
  topic,
}: {
  hovered: HoveredPoint
  topic: Topic | undefined
}) {
  const { point, placement } = hovered
  const style = {
    left: placement.left,
    top: placement.top,
    '--topic-color': topicColor(point.topicId),
    '--arrow-shift': `${placement.arrowShift}px`,
  } as CSSProperties

  return (
    <div role="tooltip" className={`map-tooltip map-tooltip-${placement.side}`} style={style}>
      <span className="map-tooltip-topic">{topic?.label}</span>
      <span className="map-tooltip-text">
        {truncateComment(point.text, MAX_TOOLTIP_CHARACTERS)}
      </span>
    </div>
  )
}
