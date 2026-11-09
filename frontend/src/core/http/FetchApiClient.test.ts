import { describe, expect, it, vi } from 'vitest'
import { AppError } from '../errors/AppError'
import { ErrorCode } from '../errors/ErrorCode'
import { FetchApiClient } from './FetchApiClient'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function buildClient(fetchImplementation: typeof fetch): FetchApiClient {
  return new FetchApiClient('/api', fetchImplementation)
}

describe('FetchApiClient', () => {
  it('sends GET requests to the base URL plus path', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ status: 'ok' }))

    const result = await buildClient(fetchMock).get<{ status: string }>('/health')

    expect(result).toEqual({ status: 'ok' })
    expect(fetchMock).toHaveBeenCalledWith('/api/health', { method: 'GET' })
  })

  it('sends JSON bodies with a content type header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }))

    await buildClient(fetchMock).postJson('/toxicity/analyze', { text: 'hi' })

    expect(fetchMock).toHaveBeenCalledWith('/api/toxicity/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'hi' }),
    })
  })

  it('sends form data without forcing a content type', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }))
    const form = new FormData()
    form.append('file', new File(['a'], 'a.csv'))

    await buildClient(fetchMock).postForm('/toxicity/batch', form)

    expect(fetchMock).toHaveBeenCalledWith('/api/toxicity/batch', { method: 'POST', body: form })
  })

  it('turns the backend error envelope into an AppError', async () => {
    const envelope = {
      error: {
        code: 'missing_column',
        message: "The file must have a 'comment_text' column.",
        details: { found: ['text'] },
      },
    }
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(envelope, 422))

    const attempt = buildClient(fetchMock).get('/anything')

    await expect(attempt).rejects.toBeInstanceOf(AppError)
    await expect(attempt).rejects.toMatchObject({
      code: ErrorCode.MissingColumn,
      message: "The file must have a 'comment_text' column.",
      details: { found: ['text'] },
    })
  })

  it('reports an unreachable server in plain language', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(buildClient(fetchMock).get('/health')).rejects.toMatchObject({
      code: ErrorCode.NetworkError,
    })
  })

  it('reports error responses that are not in the envelope format', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('Bad gateway', { status: 502 }))

    await expect(buildClient(fetchMock).get('/health')).rejects.toMatchObject({
      code: ErrorCode.UnexpectedResponse,
    })
  })

  it('reports successful responses that are not JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('<html>', { status: 200 }))

    await expect(buildClient(fetchMock).get('/health')).rejects.toMatchObject({
      code: ErrorCode.UnexpectedResponse,
    })
  })

  it('falls back to a generic code when the backend sends an unknown one', async () => {
    const envelope = { error: { code: 'brand_new_code', message: 'New problem', details: {} } }
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(envelope, 500))

    await expect(buildClient(fetchMock).get('/x')).rejects.toMatchObject({
      code: ErrorCode.InternalError,
      message: 'New problem',
    })
  })
})
