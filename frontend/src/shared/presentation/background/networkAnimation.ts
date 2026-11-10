import { drawNetwork } from './networkRenderer'
import {
  adjustNodeCount,
  computeNodeCount,
  stepNodes,
  type Bounds,
  type NetworkNode,
  type Pointer,
} from './networkSimulation'

export interface NetworkAnimation {
  stop: () => void
}

interface NetworkAnimationOptions {
  random?: () => number
}

const FALLBACK_RGB = '47 111 143'
const MAX_FRAME_SECONDS = 0.05
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'

function createPointerTracker() {
  let pointer: Pointer | null = null
  const handleMove = (event: MouseEvent) => {
    pointer = { x: event.clientX, y: event.clientY }
  }
  const handleLeave = () => {
    pointer = null
  }
  return {
    get current() {
      return pointer
    },
    attach() {
      window.addEventListener('mousemove', handleMove)
      document.addEventListener('mouseleave', handleLeave)
    },
    detach() {
      window.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseleave', handleLeave)
    },
  }
}

function readNetworkRgb(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--network-rgb')
  return value.trim() || FALLBACK_RGB
}

/** Draws a drifting node network that reacts to the mouse. Returns a handle to stop it. */
export function startNetworkAnimation(
  canvas: HTMLCanvasElement,
  { random = Math.random }: NetworkAnimationOptions = {},
): NetworkAnimation {
  const context = canvas.getContext('2d')
  if (!context) return { stop: () => {} }

  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches
  const colorScheme = window.matchMedia(DARK_SCHEME_QUERY)
  let size: Bounds = { width: 0, height: 0 }
  let nodes: NetworkNode[] = []
  const pointer = createPointerTracker()
  let rgb = readNetworkRgb()
  let frameId: number | null = null
  let previousTimestamp: number | null = null

  const render = () => drawNetwork(context, nodes, pointer.current, size, rgb)

  const resize = () => {
    const ratio = window.devicePixelRatio || 1
    size = { width: window.innerWidth, height: window.innerHeight }
    canvas.width = Math.round(size.width * ratio)
    canvas.height = Math.round(size.height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    nodes = adjustNodeCount(nodes, computeNodeCount(size), size, random)
  }

  const animate = (timestamp: number) => {
    const elapsed = previousTimestamp === null ? 0 : (timestamp - previousTimestamp) / 1000
    previousTimestamp = timestamp
    stepNodes(nodes, size, Math.min(elapsed, MAX_FRAME_SECONDS), pointer.current)
    render()
    frameId = requestAnimationFrame(animate)
  }

  const handleResize = () => {
    resize()
    if (prefersReducedMotion) render()
  }
  const handleColorSchemeChange = () => {
    rgb = readNetworkRgb()
    if (prefersReducedMotion) render()
  }

  resize()
  render()
  window.addEventListener('resize', handleResize)
  colorScheme.addEventListener('change', handleColorSchemeChange)
  if (!prefersReducedMotion) {
    pointer.attach()
    frameId = requestAnimationFrame(animate)
  }

  return {
    stop: () => {
      if (frameId !== null) cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
      pointer.detach()
      colorScheme.removeEventListener('change', handleColorSchemeChange)
    },
  }
}
