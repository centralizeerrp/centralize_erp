export type Role = 'superadmin' | 'admin' | 'hr' | 'supervisor' | 'employee'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  /** True for a newly approved account: it must set its own password first. */
  mustChangePassword?: boolean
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

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}
