import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { buildModelCatalog } from '@/test/buildModelCatalog'
import { useModelSelection } from './useModelSelection'

function buildSource(result: Promise<ReturnType<typeof buildModelCatalog>>) {
  return { execute: vi.fn().mockReturnValue(result) }
}

describe('useModelSelection', () => {
  it('starts loading and selects the default model once the catalog arrives', async () => {
    const source = buildSource(Promise.resolve(buildModelCatalog()))

    const { result } = renderHook(() => useModelSelection(source))

    expect(result.current.isLoading).toBe(true)
    expect(result.current.selectedModel).toBeUndefined()
    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.options).toHaveLength(3)
    expect(result.current.selectedModel).toBe('mock')
  })

  it('remembers the model chosen by the user', async () => {
    const source = buildSource(Promise.resolve(buildModelCatalog()))
    const { result } = renderHook(() => useModelSelection(source))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.select('dummy'))

    expect(result.current.selectedModel).toBe('dummy')
  })

  it('ignores models that are not available yet', async () => {
    const source = buildSource(Promise.resolve(buildModelCatalog()))
    const { result } = renderHook(() => useModelSelection(source))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => result.current.select('distilbert'))

    expect(result.current.selectedModel).toBe('mock')
  })

  it('reports a failure and leaves the choice to the server default', async () => {
    const source = { execute: vi.fn().mockRejectedValue(new Error('offline')) }

    const { result } = renderHook(() => useModelSelection(source))

    await waitFor(() => expect(result.current.hasFailed).toBe(true))
    expect(result.current.isLoading).toBe(false)
    expect(result.current.options).toEqual([])
    expect(result.current.selectedModel).toBeUndefined()
  })
})
