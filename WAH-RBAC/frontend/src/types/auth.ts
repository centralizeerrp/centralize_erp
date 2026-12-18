export type Role = 'admin' | 'hr' | 'supervisor' | 'employee'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Session {
  token: string
  user: User
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}
