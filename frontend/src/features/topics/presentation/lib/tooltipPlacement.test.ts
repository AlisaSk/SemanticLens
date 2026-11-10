import { describe, expect, it } from 'vitest'
import { computeTooltipPlacement, TooltipSide } from './tooltipPlacement'

const tooltip = { width: 200, height: 80 }

describe('computeTooltipPlacement', () => {
  it('centers the tooltip above the point', () => {
    const placement = computeTooltipPlacement({ x: 300, y: 200 }, { width: 600 }, tooltip)

    expect(placement).toMatchObject({ left: 300, side: TooltipSide.Above, arrowShift: 0 })
  })

  it('keeps the tooltip inside the left edge and moves the arrow to the point', () => {
    const placement = computeTooltipPlacement({ x: 20, y: 200 }, { width: 600 }, tooltip)

    expect(placement.left).toBe(100)
    expect(placement.arrowShift).toBe(-80)
  })

  it('keeps the tooltip inside the right edge and moves the arrow to the point', () => {
    const placement = computeTooltipPlacement({ x: 590, y: 200 }, { width: 600 }, tooltip)

    expect(placement.left).toBe(500)
    expect(placement.arrowShift).toBe(90)
  })

  it('shows the tooltip below the point when there is no room above', () => {
    const placement = computeTooltipPlacement({ x: 300, y: 30 }, { width: 600 }, tooltip)

    expect(placement.side).toBe(TooltipSide.Below)
    expect(placement.top).toBeGreaterThan(30)
  })

  it('places an above tooltip higher than the point', () => {
    const placement = computeTooltipPlacement({ x: 300, y: 200 }, { width: 600 }, tooltip)

    expect(placement.top).toBeLessThan(200)
  })

  it('centers the tooltip when the container is narrower than the tooltip', () => {
    const placement = computeTooltipPlacement({ x: 50, y: 200 }, { width: 120 }, tooltip)

    expect(placement.left).toBe(60)
  })
})
