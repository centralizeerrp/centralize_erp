import axios from 'axios'
import { readSession } from '../utils/storage'

/**
 * Leave VITE_API_URL empty to use the built-in demo accounts (see
 * mockUsers.ts). Set it to your backend, for example
 * http://localhost:8000/api, to use real authentication.
 */
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

export const USE_MOCK_AUTH = API_URL === ''

export const client = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const session = readSession()
  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`
  }
  return config
})
