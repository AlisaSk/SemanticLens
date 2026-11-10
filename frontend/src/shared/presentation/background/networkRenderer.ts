import {
  findLinks,
  findPointerLinks,
  LINK_DISTANCE,
  POINTER_RADIUS,
  type Bounds,
  type NetworkNode,
  type Pointer,
} from './networkSimulation'

const LINK_ALPHA = 0.35
const POINTER_LINK_ALPHA = 0.7
const NODE_ALPHA = 0.75
const GLOW_ALPHA = 0.14
const GLOW_SCALE = 4.5

function color(rgb: string, alpha: number): string {
  return `rgb(${rgb} / ${alpha})`
}

function drawLine(
  context: CanvasRenderingContext2D,
  from: Pointer,
  to: Pointer,
  style: string,
): void {
  context.strokeStyle = style
  context.beginPath()
  context.moveTo(from.x, from.y)
  context.lineTo(to.x, to.y)
  context.stroke()
}

function drawCircle(
  context: CanvasRenderingContext2D,
  node: Pointer,
  radius: number,
  style: string,
) {
  context.fillStyle = style
  context.beginPath()
  context.arc(node.x, node.y, radius, 0, Math.PI * 2)
  context.fill()
}

function drawNodeLinks(context: CanvasRenderingContext2D, nodes: NetworkNode[], rgb: string) {
  for (const link of findLinks(nodes, LINK_DISTANCE)) {
    drawLine(context, nodes[link.from]!, nodes[link.to]!, color(rgb, LINK_ALPHA * link.strength))
  }
}

function drawPointerLinks(
  context: CanvasRenderingContext2D,
  nodes: NetworkNode[],
  pointer: Pointer | null,
  rgb: string,
) {
  if (!pointer) return
  for (const link of findPointerLinks(nodes, pointer, POINTER_RADIUS)) {
    drawLine(context, pointer, nodes[link.index]!, color(rgb, POINTER_LINK_ALPHA * link.strength))
  }
}

function drawNodes(context: CanvasRenderingContext2D, nodes: NetworkNode[], rgb: string) {
  for (const node of nodes) {
    if (node.isGlowing) drawCircle(context, node, node.radius * GLOW_SCALE, color(rgb, GLOW_ALPHA))
    drawCircle(context, node, node.radius, color(rgb, NODE_ALPHA))
  }
}

export function drawNetwork(
  context: CanvasRenderingContext2D,
  nodes: NetworkNode[],
  pointer: Pointer | null,
  size: Bounds,
  rgb: string,
): void {
  context.clearRect(0, 0, size.width, size.height)
  context.lineWidth = 1
  drawNodeLinks(context, nodes, rgb)
  drawPointerLinks(context, nodes, pointer, rgb)
  drawNodes(context, nodes, rgb)
}
