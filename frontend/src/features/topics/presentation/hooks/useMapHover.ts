import { useRef, useState } from 'react'
import type { TopicPoint } from '../../domain/entities/TopicDiscovery'
import { computeTooltipPlacement, type TooltipPlacement } from '../lib/tooltipPlacement'

export const TOOLTIP_SIZE = { width: 220, height: 84 }

export interface HoveredPoint {
  point: TopicPoint
  placement: TooltipPlacement
}

/** Tracks the hovered map point and where its tooltip should be drawn inside the wrapper. */
export function useMapHover() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<HoveredPoint | null>(null)

  const showTooltip = (point: TopicPoint, element: Element) => {
    if (!wrapperRef.current) return
    const wrapperBox = wrapperRef.current.getBoundingClientRect()
    const pointBox = element.getBoundingClientRect()
    const position = {
      x: pointBox.left + pointBox.width / 2 - wrapperBox.left,
      y: pointBox.top + pointBox.height / 2 - wrapperBox.top,
    }
    const placement = computeTooltipPlacement(position, { width: wrapperBox.width }, TOOLTIP_SIZE)
    setHovered({ point, placement })
  }

  const hideTooltip = () => setHovered(null)

  return { wrapperRef, hovered, showTooltip, hideTooltip }
}
