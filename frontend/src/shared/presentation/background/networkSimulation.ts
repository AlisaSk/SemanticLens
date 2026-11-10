export interface NetworkNode {
  x: number
  y: number
  vx: number
  vy: number
  baseVx: number
  baseVy: number
  radius: number
  isGlowing: boolean
}

export interface Bounds {
  width: number
  height: number
}

export interface Pointer {
  x: number
  y: number
}

export interface Link {
  from: number
  to: number
  strength: number
}

export interface PointerLink {
  index: number
  strength: number
}

export const LINK_DISTANCE = 150
export const POINTER_RADIUS = 170
export const MIN_NODE_COUNT = 100
export const MAX_NODE_COUNT = 200
export const MAX_NODE_SPEED = 40

export const AREA_PER_NODE = 14000
const MIN_NODE_SPEED = 8
const MAX_VELOCITY = MAX_NODE_SPEED * 3
const RELAX_RATE = 4
const POINTER_PULL = 300
const POINTER_HOLD_DISTANCE = 30
const MIN_RADIUS = 1.2
const RADIUS_RANGE = 1.8
const GLOWING_SHARE = 0.12

export function computeNodeCount({ width, height }: Bounds): number {
  const count = Math.round((width * height) / AREA_PER_NODE)
  return Math.min(MAX_NODE_COUNT, Math.max(MIN_NODE_COUNT, count))
}

function createNode(bounds: Bounds, random: () => number): NetworkNode {
  const x = random() * bounds.width
  const y = random() * bounds.height
  const angle = random() * Math.PI * 2
  const speed = MIN_NODE_SPEED + random() * (MAX_NODE_SPEED - MIN_NODE_SPEED)
  const vx = Math.cos(angle) * speed
  const vy = Math.sin(angle) * speed
  return {
    x,
    y,
    vx,
    vy,
    baseVx: vx,
    baseVy: vy,
    radius: MIN_RADIUS + random() * RADIUS_RANGE,
    isGlowing: random() < GLOWING_SHARE,
  }
}

export function createNodes(count: number, bounds: Bounds, random: () => number): NetworkNode[] {
  return Array.from({ length: count }, () => createNode(bounds, random))
}

export function adjustNodeCount(
  nodes: NetworkNode[],
  count: number,
  bounds: Bounds,
  random: () => number,
): NetworkNode[] {
  if (count <= nodes.length) return nodes.slice(0, count)
  return [...nodes, ...createNodes(count - nodes.length, bounds, random)]
}

function relaxToDrift(node: NetworkNode, deltaSeconds: number): void {
  const factor = Math.min(1, RELAX_RATE * deltaSeconds)
  node.vx += (node.baseVx - node.vx) * factor
  node.vy += (node.baseVy - node.vy) * factor
}

function pullTowardPointer(node: NetworkNode, pointer: Pointer, deltaSeconds: number): void {
  const dx = pointer.x - node.x
  const dy = pointer.y - node.y
  const distance = Math.hypot(dx, dy)
  if (distance >= POINTER_RADIUS || distance <= POINTER_HOLD_DISTANCE) return
  const acceleration = POINTER_PULL * (1 - distance / POINTER_RADIUS)
  node.vx += (dx / distance) * acceleration * deltaSeconds
  node.vy += (dy / distance) * acceleration * deltaSeconds
}

function limitSpeed(node: NetworkNode): void {
  const speed = Math.hypot(node.vx, node.vy)
  if (speed <= MAX_VELOCITY) return
  node.vx = (node.vx / speed) * MAX_VELOCITY
  node.vy = (node.vy / speed) * MAX_VELOCITY
}

function bounceOffEdges(node: NetworkNode, bounds: Bounds): void {
  if (node.x < 0) {
    node.x = 0
    node.vx = Math.abs(node.vx)
    node.baseVx = Math.abs(node.baseVx)
  } else if (node.x > bounds.width) {
    node.x = bounds.width
    node.vx = -Math.abs(node.vx)
    node.baseVx = -Math.abs(node.baseVx)
  }
  if (node.y < 0) {
    node.y = 0
    node.vy = Math.abs(node.vy)
    node.baseVy = Math.abs(node.baseVy)
  } else if (node.y > bounds.height) {
    node.y = bounds.height
    node.vy = -Math.abs(node.vy)
    node.baseVy = -Math.abs(node.baseVy)
  }
}

/** Advances the simulation in place. Nodes drift, bounce off the edges and lean toward the pointer. */
export function stepNodes(
  nodes: NetworkNode[],
  bounds: Bounds,
  deltaSeconds: number,
  pointer: Pointer | null,
): void {
  for (const node of nodes) {
    relaxToDrift(node, deltaSeconds)
    if (pointer) pullTowardPointer(node, pointer, deltaSeconds)
    limitSpeed(node)
    node.x += node.vx * deltaSeconds
    node.y += node.vy * deltaSeconds
    bounceOffEdges(node, bounds)
  }
}

export function findLinks(nodes: readonly NetworkNode[], maxDistance: number): Link[] {
  const links: Link[] = []
  for (let from = 0; from < nodes.length; from++) {
    for (let to = from + 1; to < nodes.length; to++) {
      const distance = Math.hypot(nodes[from]!.x - nodes[to]!.x, nodes[from]!.y - nodes[to]!.y)
      if (distance < maxDistance) links.push({ from, to, strength: 1 - distance / maxDistance })
    }
  }
  return links
}

export function findPointerLinks(
  nodes: readonly NetworkNode[],
  pointer: Pointer | null,
  radius: number,
): PointerLink[] {
  if (!pointer) return []
  const links: PointerLink[] = []
  nodes.forEach((node, index) => {
    const distance = Math.hypot(node.x - pointer.x, node.y - pointer.y)
    if (distance < radius) links.push({ index, strength: 1 - distance / radius })
  })
  return links
}
