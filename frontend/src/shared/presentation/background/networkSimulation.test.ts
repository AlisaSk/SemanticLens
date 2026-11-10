import { describe, expect, it } from 'vitest'
import {
  adjustNodeCount,
  AREA_PER_NODE,
  computeNodeCount,
  createNodes,
  findLinks,
  findPointerLinks,
  LINK_DISTANCE,
  MAX_NODE_COUNT,
  MAX_NODE_SPEED,
  MIN_NODE_COUNT,
  POINTER_RADIUS,
  stepNodes,
  type Bounds,
  type NetworkNode,
} from './networkSimulation'

const bounds = { width: 200, height: 100 }

function makeNode(overrides: Partial<NetworkNode> = {}): NetworkNode {
  const node = { x: 50, y: 50, vx: 0, vy: 0, baseVx: 0, baseVy: 0, radius: 2, isGlowing: false }
  const merged = { ...node, ...overrides }
  return { ...merged, baseVx: overrides.baseVx ?? merged.vx, baseVy: overrides.baseVy ?? merged.vy }
}

function sequence(values: number[]): () => number {
  let index = 0
  return () => values[index++ % values.length] ?? 0
}

describe('createNodes', () => {
  it('creates the requested number of nodes inside the bounds', () => {
    const nodes = createNodes(30, bounds, Math.random)

    expect(nodes).toHaveLength(30)
    for (const node of nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0)
      expect(node.x).toBeLessThanOrEqual(bounds.width)
      expect(node.y).toBeGreaterThanOrEqual(0)
      expect(node.y).toBeLessThanOrEqual(bounds.height)
    }
  })

  it('places nodes using the given random source', () => {
    const [node] = createNodes(1, bounds, () => 0.5)

    expect(node?.x).toBe(100)
    expect(node?.y).toBe(50)
  })

  it('gives every node a slow drift in a random direction', () => {
    const nodes = createNodes(20, bounds, Math.random)

    for (const node of nodes) {
      const speed = Math.hypot(node.baseVx, node.baseVy)
      expect(speed).toBeGreaterThan(0)
      expect(speed).toBeLessThanOrEqual(MAX_NODE_SPEED)
      expect(node.vx).toBe(node.baseVx)
    }
  })

  it('is repeatable for the same random sequence', () => {
    const values = [0.1, 0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6]

    expect(createNodes(3, bounds, sequence(values))).toEqual(
      createNodes(3, bounds, sequence(values)),
    )
  })
})

describe('adjustNodeCount', () => {
  it('adds nodes when the count grows and keeps the existing ones', () => {
    const nodes = createNodes(5, bounds, Math.random)

    const adjusted = adjustNodeCount(nodes, 8, bounds, Math.random)

    expect(adjusted).toHaveLength(8)
    expect(adjusted.slice(0, 5)).toEqual(nodes)
  })

  it('removes nodes when the count shrinks', () => {
    const nodes = createNodes(8, bounds, Math.random)

    expect(adjustNodeCount(nodes, 3, bounds, Math.random)).toEqual(nodes.slice(0, 3))
  })
})

describe('stepNodes', () => {
  it('moves nodes by their velocity', () => {
    const nodes = [makeNode({ x: 10, y: 10, vx: 20, vy: -10 })]

    stepNodes(nodes, bounds, 0.5, null)

    expect(nodes[0]?.x).toBeCloseTo(20)
    expect(nodes[0]?.y).toBeCloseTo(5)
  })

  it.each([
    ['right', { x: 199, y: 50, vx: 20, vy: 0 }, 'x', 200, 'vx', -1],
    ['left', { x: 1, y: 50, vx: -20, vy: 0 }, 'x', 0, 'vx', 1],
    ['bottom', { x: 100, y: 99, vx: 0, vy: 20 }, 'y', 100, 'vy', -1],
    ['top', { x: 100, y: 1, vx: 0, vy: -20 }, 'y', 0, 'vy', 1],
  ] as const)('bounces off the %s edge', (_edge, start, axis, edge, velocityKey, direction) => {
    const nodes = [makeNode(start)]

    stepNodes(nodes, bounds, 0.1, null)

    expect(nodes[0]?.[axis]).toBe(edge)
    expect(Math.sign(nodes[0]?.[velocityKey] ?? 0)).toBe(direction)
  })

  it('also turns the drift around so the node does not stick to the edge', () => {
    const nodes = [makeNode({ x: 199, y: 50, vx: 20 })]

    stepNodes(nodes, bounds, 0.1, null)
    stepNodes(nodes, bounds, 0.1, null)

    expect(nodes[0]?.baseVx).toBeLessThan(0)
    expect(nodes[0]?.x).toBeLessThan(200)
  })

  it('pulls back nodes that are outside smaller bounds', () => {
    const nodes = [makeNode({ x: 900, y: 700 })]

    stepNodes(nodes, bounds, 0.016, null)

    expect(nodes[0]?.x).toBeLessThanOrEqual(bounds.width)
    expect(nodes[0]?.y).toBeLessThanOrEqual(bounds.height)
  })

  it('attracts nodes near the pointer', () => {
    const wide = { width: 1000, height: 1000 }
    const nodes = [makeNode({ x: 500, y: 500 })]

    stepNodes(nodes, wide, 0.1, { x: 560, y: 500 })

    expect(nodes[0]?.vx).toBeGreaterThan(0)
    expect(nodes[0]?.vy).toBeCloseTo(0)
  })

  it('does not affect nodes far from the pointer', () => {
    const wide = { width: 1000, height: 1000 }
    const nodes = [makeNode({ x: 100, y: 100, vx: 5, vy: 5 })]

    stepNodes(nodes, wide, 0.1, { x: 100 + POINTER_RADIUS + 50, y: 100 })

    expect(nodes[0]?.vx).toBeCloseTo(5)
    expect(nodes[0]?.vy).toBeCloseTo(5)
  })

  it('settles back to the drift speed when the pointer leaves', () => {
    const nodes = [makeNode({ x: 100, y: 50, vx: 80, baseVx: 10 })]

    for (let frame = 0; frame < 120; frame++)
      stepNodes(nodes, { width: 100000, height: 100 }, 0.016, null)

    expect(nodes[0]?.vx).toBeCloseTo(10, 0)
  })

  it('never exceeds the maximum speed', () => {
    const wide = { width: 1000, height: 1000 }
    const nodes = [makeNode({ x: 500, y: 500, vx: 10000 })]

    stepNodes(nodes, wide, 0.001, { x: 501, y: 500 })

    expect(Math.hypot(nodes[0]?.vx ?? 0, nodes[0]?.vy ?? 0)).toBeLessThanOrEqual(MAX_NODE_SPEED * 3)
  })
})

describe('findLinks', () => {
  it('links nodes closer than the link distance, once per pair', () => {
    const nodes = [makeNode({ x: 0, y: 0 }), makeNode({ x: 50, y: 0 }), makeNode({ x: 500, y: 0 })]

    const links = findLinks(nodes, LINK_DISTANCE)

    expect(links).toHaveLength(1)
    expect(links[0]).toMatchObject({ from: 0, to: 1 })
  })

  it('makes links stronger the closer the nodes are', () => {
    const nodes = [makeNode({ x: 0, y: 0 }), makeNode({ x: 10, y: 0 }), makeNode({ x: 100, y: 0 })]

    const links = findLinks(nodes, 120)
    const near = links.find((link) => link.from === 0 && link.to === 1)
    const far = links.find((link) => link.from === 0 && link.to === 2)

    expect(near?.strength).toBeGreaterThan(far?.strength ?? 1)
    expect(near?.strength).toBeLessThanOrEqual(1)
    expect(far?.strength).toBeGreaterThan(0)
  })

  it('returns nothing for zero or one node', () => {
    expect(findLinks([], 100)).toEqual([])
    expect(findLinks([makeNode()], 100)).toEqual([])
  })
})

describe('findPointerLinks', () => {
  it('links the pointer to nodes within the radius only', () => {
    const nodes = [makeNode({ x: 100, y: 100 }), makeNode({ x: 900, y: 900 })]

    const links = findPointerLinks(nodes, { x: 110, y: 100 }, POINTER_RADIUS)

    expect(links.map((link) => link.index)).toEqual([0])
    expect(links[0]?.strength).toBeGreaterThan(0.9)
  })

  it('returns nothing without a pointer', () => {
    expect(findPointerLinks([makeNode()], null, POINTER_RADIUS)).toEqual([])
  })
})

describe('computeNodeCount', () => {
  it('uses more nodes for bigger screens', () => {
    const squareOf = (nodeCount: number): Bounds => {
      const side = Math.sqrt(nodeCount * AREA_PER_NODE)
      return { width: side, height: side }
    }

    expect(computeNodeCount(squareOf(MIN_NODE_COUNT + 30))).toBeGreaterThan(
      computeNodeCount(squareOf(MIN_NODE_COUNT + 10)),
    )
  })

  it('stays within the minimum and maximum', () => {
    expect(computeNodeCount({ width: 100, height: 100 })).toBe(MIN_NODE_COUNT)
    expect(computeNodeCount({ width: 6000, height: 4000 })).toBe(MAX_NODE_COUNT)
  })
})
