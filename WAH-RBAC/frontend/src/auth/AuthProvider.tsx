import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/authApi'
import type { LoginCredentials, RegisterPayload, Session } from '../types/auth'
import { clearSession, readSession, writeSession } from '../utils/storage'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(() => readSession())

  const login = useCallback(async (credentials: LoginCredentials) => {
    const next = await authApi.login(credentials)
    writeSession(next)
    setSession(next)
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const next = await authApi.register(payload)
    writeSession(next)
    setSession(next)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user: session?.user ?? null, login, register, logout }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
