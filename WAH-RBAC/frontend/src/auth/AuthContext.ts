import { createContext } from 'react'
import type {
  ChangePasswordPayload,
  LoginCredentials,
  RegisterPayload,
  User,
} from '../types/auth'

export interface AuthContextValue {
  user: User | null
  login: (credentials: LoginCredentials) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  changePassword: (payload: ChangePasswordPayload) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
