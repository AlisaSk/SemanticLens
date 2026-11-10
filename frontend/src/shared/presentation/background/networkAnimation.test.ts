import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startNetworkAnimation } from './networkAnimation'

type FakeContext = CanvasRenderingContext2D & Record<string, ReturnType<typeof vi.fn>>

function createFakeContext(): FakeContext {
  const methods = new Map<string, ReturnType<typeof vi.fn>>()
  return new Proxy({} as FakeContext, {
    get(target, property: string) {
      if (property in target) return target[property as keyof typeof target]
      if (!methods.has(property)) methods.set(property, vi.fn())
      return methods.get(property)
    },
    set(target, property: string, value) {
      ;(target as Record<string, unknown>)[property] = value
      return true
    },
  })
}

function stubMotionPreference(prefersReducedMotion: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: prefersReducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

function createCanvas(context: FakeContext): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  vi.spyOn(canvas, 'getContext').mockReturnValue(context)
  return canvas
}

describe('startNetworkAnimation', () => {
  let requestFrame: ReturnType<typeof vi.fn>
  let cancelFrame: ReturnType<typeof vi.fn>

  beforeEach(() => {
    requestFrame = vi.fn(() => 42)
    cancelFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    vi.stubGlobal('cancelAnimationFrame', cancelFrame)
    vi.stubGlobal('devicePixelRatio', 2)
    stubMotionPreference(false)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sizes the canvas to the window in device pixels', () => {
    const canvas = createCanvas(createFakeContext())

    startNetworkAnimation(canvas)

    expect(canvas.width).toBe(window.innerWidth * 2)
    expect(canvas.height).toBe(window.innerHeight * 2)
  })

  it('draws a first frame and keeps animating', () => {
    const context = createFakeContext()

    startNetworkAnimation(createCanvas(context))

    expect(context.clearRect).toHaveBeenCalled()
    expect(context.arc).toHaveBeenCalled()
    expect(requestFrame).toHaveBeenCalledTimes(1)
  })

  it('draws only one still frame when the user prefers reduced motion', () => {
    stubMotionPreference(true)
    const context = createFakeContext()

    startNetworkAnimation(createCanvas(context))

    expect(context.arc).toHaveBeenCalled()
    expect(requestFrame).not.toHaveBeenCalled()
  })

  it('connects the pointer to nearby nodes', () => {
    const context = createFakeContext()
    startNetworkAnimation(createCanvas(context), { random: () => 0.5 })
    const [animate] = requestFrame.mock.calls[0] as [FrameRequestCallback]

    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 400, clientY: 300 }))
    vi.mocked(context.moveTo).mockClear()
    animate(16)

    expect(context.moveTo).toHaveBeenCalledWith(400, 300)
  })

  it('stops the loop and removes its listeners', () => {
    const removeListener = vi.spyOn(window, 'removeEventListener')
    const animation = startNetworkAnimation(createCanvas(createFakeContext()))

    animation.stop()

    expect(cancelFrame).toHaveBeenCalledWith(42)
    const removed = removeListener.mock.calls.map(([eventName]) => eventName)
    expect(removed).toEqual(expect.arrayContaining(['mousemove', 'resize']))
  })

  it('does nothing when the canvas has no 2d context', () => {
    const canvas = document.createElement('canvas')
    vi.spyOn(canvas, 'getContext').mockReturnValue(null)

    const animation = startNetworkAnimation(canvas)

    expect(requestFrame).not.toHaveBeenCalled()
    expect(() => animation.stop()).not.toThrow()
  })
})
