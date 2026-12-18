import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { LoadingScreen } from '../components/LoadingScreen'
import { LoadingContext } from './LoadingContext'
import type { LoadingContextValue } from './LoadingContext'

interface LoadingProviderProps {
  children: ReactNode
}

interface LoadingState {
  message: string
  hint?: string
  steps?: string[]
  stepMs: number
}

const DEFAULT_MIN_MS = 800

export function LoadingProvider({ children }: LoadingProviderProps) {
  const [state, setState] = useState<LoadingState | null>(null)

  const run = useCallback<LoadingContextValue['run']>(
    async (message, task, options = {}) => {
      const { hint, steps, minMs = DEFAULT_MIN_MS } = options
      const startedAt = Date.now()
      const stepMs = steps?.length
        ? Math.max(350, Math.floor(minMs / steps.length))
        : 0
      setState({ message, hint, steps, stepMs })
      try {
        const result = await task()
        const remaining = minMs - (Date.now() - startedAt)
        if (remaining > 0) {
          await new Promise((resolve) => setTimeout(resolve, remaining))
        }
        return result
      } finally {
        setState(null)
      }
    },
    [],
  )

  const value = useMemo<LoadingContextValue>(() => ({ run }), [run])

  return (
    <LoadingContext.Provider value={value}>
      {children}
      {state && (
        <LoadingScreen
          message={state.message}
          hint={state.hint}
          steps={state.steps}
          stepMs={state.stepMs}
        />
      )}
    </LoadingContext.Provider>
  )
}
