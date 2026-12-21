import axios from 'axios'
import type { Role } from '../types/auth'
import { saveMockGrants } from './accessApi'
import type { SystemGrant } from './accessApi'
import { USE_MOCK_AUTH, client } from './client'
import { allMockAccounts, saveRegisteredAccount } from './mockUsers'

export type AccountStatus = 'pending' | 'approved' | 'rejected'
export type Decision = 'approve' | 'reject'

/** An account that HR created in WAH Payroll and that waits for approval. */
export interface AccountRequest {
  id: string
  name: string
  email: string
  role: Role
  /** Name of the HR person who created the account. */
  createdBy: string
  /** ISO date. */
  createdAt: string
  status: AccountStatus
  /** Date only, such as "1998-04-12". The age is worked out from this. */
  birthDate?: string
  maritalStatus?: string
  religion?: string
  /** The systems given when the account was approved. */
  access?: SystemGrant[]
}

/**
 * Expected backend contract when VITE_API_URL is set (all need the super
 * admin's Bearer token, and the server must check the role too):
 *
 *   GET  {VITE_API_URL}/accounts/requests
 *        response: AccountRequest[]
 *   POST {VITE_API_URL}/accounts/requests/:id/approve
 *        body: { access: SystemGrant[] }  (at least one system)
 *        response: the updated AccountRequest
 *   POST {VITE_API_URL}/accounts/requests/:id/reject
 *        response: the updated AccountRequest
 *
 * The requests are filled by WAH Payroll when HR creates an account.
 * Errors should return a JSON body with a "message" field.
 */

/** Demo password for accounts approved while the backend is mocked. */
export const MOCK_TEMP_PASSWORD = 'welcome123'

const REQUESTS_KEY = 'wah.mock.accountRequests.v2'
const DAY = 86_400_000

function seedRequests(): AccountRequest[] {
  const now = Date.now()
  return [
    {
      id: 'req-1',
      name: 'Maria Lopez',
      birthDate: '1998-04-12',
      maritalStatus: 'Single',
      religion: 'Roman Catholic',
      email: 'maria.lopez@wah.local',
      role: 'employee',
      createdBy: 'Hana Reyes',
      createdAt: new Date(now - 2 * DAY).toISOString(),
      status: 'pending',
    },
    {
      id: 'req-2',
      name: 'Paolo Garcia',
      birthDate: '1989-12-30',
      maritalStatus: 'Married',
      religion: 'Iglesia ni Cristo',
      email: 'paolo.garcia@wah.local',
      role: 'supervisor',
      createdBy: 'Hana Reyes',
      createdAt: new Date(now - 5 * 3_600_000).toISOString(),
      status: 'pending',
    },
    {
      id: 'req-3',
      name: 'Jenny Tan',
      email: 'jenny.tan@wah.local',
      role: 'hr',
      createdBy: 'Hana Reyes',
      createdAt: new Date(now - 20 * 60_000).toISOString(),
      status: 'pending',
    },
  ]
}

function readRequests(): AccountRequest[] {
  try {
    const raw = window.localStorage.getItem(REQUESTS_KEY)
    if (raw) return JSON.parse(raw) as AccountRequest[]
    const seeded = seedRequests()
    window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(seeded))
    return seeded
  } catch {
    return seedRequests()
  }
}

function writeRequests(requests: AccountRequest[]): void {
  try {
    window.localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests))
  } catch {
    /* storage unavailable: the change only lasts until the page closes */
  }
}

function toError(error: unknown, fallback: string): Error {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)
      ?.message
    return new Error(
      message ??
        (error.response ? fallback : 'Cannot reach the server. Please try again.'),
      { cause: error },
    )
  }
  return new Error('Something went wrong. Please try again.', { cause: error })
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function listAccountRequests(): Promise<AccountRequest[]> {
  if (USE_MOCK_AUTH) {
    await wait(250)
    return readRequests()
  }

  try {
    const response = await client.get<AccountRequest[]>('/accounts/requests')
    return response.data
  } catch (error) {
    throw toError(error, 'Unable to load the account requests.')
  }
}

async function decide(
  id: string,
  action: Decision,
  access: SystemGrant[] = [],
): Promise<AccountRequest> {
  if (USE_MOCK_AUTH) {
    await wait(400)
    const requests = readRequests()
    const found = requests.find((item) => item.id === id)
    if (!found) throw new Error('This request no longer exists.')
    if (found.status !== 'pending') return found

    const updated: AccountRequest = {
      ...found,
      status: action === 'approve' ? 'approved' : 'rejected',
      ...(action === 'approve' ? { access } : {}),
    }
    writeRequests(requests.map((item) => (item.id === id ? updated : item)))

    if (action === 'approve') {
      const taken = allMockAccounts().some((a) => a.email === found.email)
      if (!taken) {
        saveRegisteredAccount({
          id: `u-${found.id}`,
          name: found.name,
          email: found.email,
          password: MOCK_TEMP_PASSWORD,
          role: found.role,
          mustChangePassword: true,
        })
      }
      saveMockGrants(
        { id: `u-${found.id}`, name: found.name, email: found.email },
        access,
      )
    }
    return updated
  }

  try {
    const response = await client.post<AccountRequest>(
      `/accounts/requests/${encodeURIComponent(id)}/${action}`,
      action === 'approve' ? { access } : undefined,
    )
    return response.data
  } catch (error) {
    throw toError(error, `Unable to ${action} this account.`)
  }
}

export function approveAccountRequest(
  id: string,
  access: SystemGrant[],
): Promise<AccountRequest> {
  return decide(id, 'approve', access)
}

export function rejectAccountRequest(id: string): Promise<AccountRequest> {
  return decide(id, 'reject')
}
