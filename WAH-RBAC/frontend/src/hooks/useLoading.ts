import { useContext } from 'react'
import { LoadingContext } from '../loading/LoadingContext'
import type { LoadingContextValue } from '../loading/LoadingContext'

export function useLoading(): LoadingContextValue {
  const context = useContext(LoadingContext)
  if (!context) {
    throw new Error('useLoading must be used inside <LoadingProvider>.')
  }
  return context
}
