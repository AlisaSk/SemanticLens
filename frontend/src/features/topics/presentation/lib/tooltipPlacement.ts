export enum TooltipSide {
  Above = 'above',
  Below = 'below',
}

export interface TooltipPlacement {
  left: number
  top: number
  side: TooltipSide
  arrowShift: number
}

interface Size {
  width: number
  height: number
}

const POINT_GAP = 12

/** Keeps the tooltip inside the container; the arrow shifts to keep pointing at the point. */
export function computeTooltipPlacement(
  point: { x: number; y: number },
  container: Pick<Size, 'width'>,
  tooltip: Size,
): TooltipPlacement {
  const halfWidth = tooltip.width / 2
  const left =
    container.width <= tooltip.width
      ? container.width / 2
      : Math.min(Math.max(point.x, halfWidth), container.width - halfWidth)
  const hasRoomAbove = point.y - POINT_GAP - tooltip.height >= 0
  return {
    left,
    top: hasRoomAbove ? point.y - POINT_GAP : point.y + POINT_GAP,
    side: hasRoomAbove ? TooltipSide.Above : TooltipSide.Below,
    arrowShift: point.x - left,
  }
}
