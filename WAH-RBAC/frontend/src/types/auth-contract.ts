/**
 * Standalone TypeScript contract matching WAH-RBAC/backend Auth, SSO,
 * Token Invalidation, and Employee Registration endpoints.
 *
 * Usage: Import endpoints and types from this file when wiring API calls.
 */

export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  ME: '/api/auth/me',
  REFRESH: '/api/auth/refresh',
  LOGOUT: '/api/auth/logout',
} as const;

export const USER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  SUSPENDED: 'SUSPENDED',
  REVOKED: 'REVOKED',
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export type PrimaryRole = 'admin' | 'hr' | 'supervisor' | 'employee';

// ---------------------------------------------------------------------------
// Request Payloads (matching backend/src/auth/dto/*.ts)
// ---------------------------------------------------------------------------

/** Provide `email` or `identifier` (email or username) along with `password`. */
export interface LoginPayload {
  identifier?: string;
  email?: string;
  password: string;
}

/** Provide `firstName` + `lastName` (recommended) or a combined `name` string. */
export interface RegisterPayload {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  suffix?: string;
  name?: string;
  email: string;
  username?: string;
  password: string;
  empCode?: string;
  department?: string;
  position?: string;
}

export interface RefreshPayload {
  refreshToken: string;
}

export interface LogoutPayload {
  refreshToken?: string;
  allDevices?: boolean;
}

// ---------------------------------------------------------------------------
// Response Payloads (matching AuthService.formatUser & controller responses)
// ---------------------------------------------------------------------------

export interface UserRoleItem {
  id: string;
  systemCode: string;
  slug: string;
  name: string;
}

export interface SubsystemAccess {
  systemCode: string;
  systemName: string;
  baseUrl: string | null;
  ssoCallbackUrl: string | null;
  externalTable: string;
  externalUserId: string;
  roles: string[];
}

export interface SubsystemMapping {
  systemCode: string;
  systemName: string;
  baseUrl: string | null;
  ssoCallbackUrl: string | null;
  externalTable: string;
  externalUserId: string;
  externalRoleSnapshot: string | null;
  isActive: boolean;
}

export interface AuthUser {
  id: string;
  empCode: string | null;
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  fullName: string;
  name: string;
  email: string;
  username: string | null;
  department: string | null;
  position: string | null;
  status: UserStatus;
  isActive: boolean;
  role: PrimaryRole;
  roles: UserRoleItem[];
  subsystems: SubsystemAccess[];
  mappings: SubsystemMapping[];
}

export interface AuthResponse {
  accessToken: string;
  /** Alias of `accessToken` provided for legacy frontend compatibility. */
  token: string;
  refreshToken: string;
  /** Access token lifetime in seconds. */
  expiresIn: number;
  user: AuthUser;
}

export interface MeResponse {
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  user: AuthUser;
}

export interface LogoutResponse {
  message: string;
}
