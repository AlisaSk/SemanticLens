import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NetworkBackground } from './NetworkBackground'

describe('NetworkBackground', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders a decorative canvas hidden from assistive technology', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)

    render(<NetworkBackground />)

    const canvas = screen.getByTestId('network-background')
    expect(canvas.tagName).toBe('CANVAS')
    expect(canvas).toHaveAttribute('aria-hidden', 'true')
  })
})
