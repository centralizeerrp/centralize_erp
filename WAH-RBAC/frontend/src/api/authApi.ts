import axios from 'axios'
import type { LoginCredentials, Session } from '../types/auth'
import { USE_MOCK_AUTH, client } from './client'
import { DEMO_ACCOUNTS } from './mockUsers'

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
  const account = DEMO_ACCOUNTS.find(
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
