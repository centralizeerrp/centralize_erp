import { createContext } from 'react'

export interface LoadingOptions {
  /** Smaller line under the message. */
  hint?: string
  /** Shortest time the screen stays up, so it never just flashes. */
  minMs?: number
  /** Checklist shown on the card; it moves down the list while it waits. */
  steps?: string[]
}

export interface LoadingContextValue {
  /**
   * Shows the full-screen loading page, runs the task, and hides the page
   * again when the task is done (and at least `minMs` has passed).
   */
  run: <T>(
    message: string,
    task: () => Promise<T> | T,
    options?: LoadingOptions,
  ) => Promise<T>
}

export const LoadingContext = createContext<LoadingContextValue | null>(null)
