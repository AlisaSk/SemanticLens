import { AppError } from '../errors/AppError'
import { ErrorCode } from '../errors/ErrorCode'
import type { ApiClient } from './ApiClient'

interface ErrorEnvelope {
  error: { code: string; message: string; details?: Record<string, unknown> }
}

const KNOWN_ERROR_CODES = new Set<string>(Object.values(ErrorCode))

export class FetchApiClient implements ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchImplementation: typeof fetch = (...args) => globalThis.fetch(...args),
  ) {}

  get<Response>(path: string): Promise<Response> {
    return this.send<Response>(path, { method: 'GET' })
  }

  postJson<Response>(path: string, body: unknown): Promise<Response> {
    return this.send<Response>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  }

  postForm<Response>(path: string, form: FormData): Promise<Response> {
    return this.send<Response>(path, { method: 'POST', body: form })
  }

  private async send<Response>(path: string, init: RequestInit): Promise<Response> {
    const response = await this.fetchOrFail(`${this.baseUrl}${path}`, init)
    const payload = await this.readJson(response)
    if (!response.ok) throw this.toAppError(payload)
    if (payload === undefined) throw this.toAppError(payload)
    return payload as Response
  }

  private async fetchOrFail(url: string, init: RequestInit): Promise<globalThis.Response> {
    try {
      return await this.fetchImplementation(url, init)
    } catch {
      throw new AppError(
        ErrorCode.NetworkError,
        'Cannot reach the server. Check your connection and try again.',
      )
    }
  }

  private async readJson(response: globalThis.Response): Promise<unknown> {
    try {
      return await response.json()
    } catch {
      return undefined
    }
  }

  private toAppError(payload: unknown): AppError {
    if (!this.isErrorEnvelope(payload)) {
      return new AppError(ErrorCode.UnexpectedResponse, 'The server sent an unexpected response.')
    }
    const { code, message, details } = payload.error
    const knownCode = KNOWN_ERROR_CODES.has(code) ? (code as ErrorCode) : ErrorCode.InternalError
    return new AppError(knownCode, message, details)
  }

  private isErrorEnvelope(payload: unknown): payload is ErrorEnvelope {
    if (typeof payload !== 'object' || payload === null || !('error' in payload)) return false
    const { error } = payload as { error: unknown }
    return typeof error === 'object' && error !== null && 'code' in error && 'message' in error
  }
}
