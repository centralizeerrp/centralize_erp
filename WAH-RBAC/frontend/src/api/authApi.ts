import axios from 'axios'
import type {
  LoginCredentials,
  RegisterPayload,
  Session,
} from '../types/auth'
import { USE_MOCK_AUTH, client } from './client'
import { allMockAccounts, saveRegisteredAccount } from './mockUsers'

/**
 * Expected backend contract when VITE_API_URL is set:
 *
 *   POST {VITE_API_URL}/auth/login
 *   body:     { "email": string, "password": string }
 *   response: { "token": string,
 *               "user": { "id": string, "name": string,
 *                         "email": string,
 *                         "role": "admin" | "hr" | "supervisor" | "employee" } }
 *
 *   POST {VITE_API_URL}/auth/register
 *   body:     { "name": string, "email": string, "password": string }
 *   response: same shape as login. The server decides the role (new accounts
 *             should start as "employee"; an admin promotes them later).
 *             Use HTTP 409 when the email is already registered.
 *
 * Errors should return a JSON body with a "message" field.
 */
export async function login(credentials: LoginCredentials): Promise<Session> {
  if (USE_MOCK_AUTH) {
    return mockLogin(credentials)
  }

  try {
    const response = await client.post<Session>('/auth/login', credentials)
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = (error.response?.data as { message?: string } | undefined)
        ?.message
      throw new Error(
        message ??
          (error.response
            ? 'Invalid email or password.'
            : 'Cannot reach the server. Please try again.'),
        { cause: error },
      )
    }
    throw new Error('Something went wrong. Please try again.', { cause: error })
  }
}

async function mockLogin(credentials: LoginCredentials): Promise<Session> {
  // Small delay so the loading state is visible, like a real request.
  await new Promise((resolve) => setTimeout(resolve, 450))

  const email = credentials.email.trim().toLowerCase()
  const account = allMockAccounts().find(
    (item) => item.email === email && item.password === credentials.password,
  )

  if (!account) {
    throw new Error('Invalid email or password.')
  }

  return {
    token: `demo-token-${account.id}`,
    user: {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    },
  }
}

export async function register(payload: RegisterPayload): Promise<Session> {
  if (USE_MOCK_AUTH) {
    return mockRegister(payload)
  }

  try {
    const response = await client.post<Session>('/auth/register', payload)
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message = (error.response?.data as { message?: string } | undefined)
        ?.message
      throw new Error(
        message ??
          (error.response?.status === 409
            ? 'An account with this email already exists.'
            : error.response
              ? 'Unable to create the account.'
              : 'Cannot reach the server. Please try again.'),
        { cause: error },
      )
    }
    throw new Error('Something went wrong. Please try again.', { cause: error })
  }
}

async function mockRegister(payload: RegisterPayload): Promise<Session> {
  await new Promise((resolve) => setTimeout(resolve, 450))

  const email = payload.email.trim().toLowerCase()
  if (allMockAccounts().some((item) => item.email === email)) {
    throw new Error('An account with this email already exists.')
  }

  const account = {
    id: `u-${Date.now()}`,
    name: payload.name.trim(),
    email,
    password: payload.password,
    role: 'employee' as const,
  }
  saveRegisteredAccount(account)

  return {
    token: `demo-token-${account.id}`,
    user: {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    },
  }
}
