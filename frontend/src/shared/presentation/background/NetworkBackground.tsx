import { useEffect, useRef } from 'react'
import { startNetworkAnimation } from './networkAnimation'

export function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    const animation = startNetworkAnimation(canvasRef.current)
    return animation.stop
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="network-background"
      aria-hidden="true"
      data-testid="network-background"
    />
  )
}
