import { useCallback, useRef, useState } from 'react'
import { toAppError, type AppError } from '@/core/errors/AppError'

export enum AsyncStatus {
  Idle = 'idle',
  Loading = 'loading',
  Success = 'success',
  Failure = 'failure',
}

interface AsyncState<Result> {
  status: AsyncStatus
  data: Result | null
  error: AppError | null
}

const IDLE_STATE = { status: AsyncStatus.Idle, data: null, error: null }

export function useAsyncAction<Args extends unknown[], Result>(
  action: (...args: Args) => Promise<Result>,
) {
  const [state, setState] = useState<AsyncState<Result>>(IDLE_STATE)
  const latestRequest = useRef(0)

  const run = useCallback(
    async (...args: Args) => {
      const request = ++latestRequest.current
      setState({ status: AsyncStatus.Loading, data: null, error: null })
      try {
        const data = await action(...args)
        if (request === latestRequest.current) {
          setState({ status: AsyncStatus.Success, data, error: null })
        }
      } catch (error) {
        if (request === latestRequest.current) {
          setState({ status: AsyncStatus.Failure, data: null, error: toAppError(error) })
        }
      }
    },
    [action],
  )

  return { ...state, run, isLoading: state.status === AsyncStatus.Loading }
}
