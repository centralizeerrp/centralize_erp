import axios from 'axios'
import type { User } from '../types/auth'
import { SYSTEMS } from '../rbac/systems'
import type { SystemCode } from '../rbac/systems'
import { USE_MOCK_AUTH, client } from './client'

/** An admin of a system can use every module and gives modules to others. */
export type AccessLevel = 'admin' | 'user'

/** What the super admin picks for each system when approving an account. */
export interface SystemGrant {
  system: SystemCode
  level: AccessLevel
}

/** A person who can open one system, and the modules they can use there. */
export interface SystemMember {
  id: string
  name: string
  email: string
  level: AccessLevel
  /** Module ids. Ignored for admins, who can use every module. */
  modules: string[]
}

/**
 * Expected backend contract when VITE_API_URL is set (Bearer token needed;
 * the server must check that the caller is the super admin or an admin of
 * that system):
 *
 *   GET {VITE_API_URL}/access/admin-systems
 *       response: SystemCode[] (every system for the super admin)
 *   GET {VITE_API_URL}/access/systems/:system/members
 *       response: SystemMember[]
 *   PUT {VITE_API_URL}/access/systems/:system/members/:id/modules
 *       body: { modules: string[] }
 *       response: the updated SystemMember
 *
 * Errors should return a JSON body with a "message" field.
 */

interface MockPerson {
  name: string
  email: string
  access: { system: SystemCode; level: AccessLevel; modules: string[] }[]
}

const ACCESS_KEY = 'wah.mock.systemAccess'

/** DEMO ONLY: who can open which system before the backend is connected. */
function seedAccess(): Record<string, MockPerson> {
  return {
    'u-admin': {
      name: 'Alex Admin',
      email: 'admin@wah.local',
      access: [
        { system: 'payroll', level: 'admin', modules: [] },
        { system: 'inventory', level: 'admin', modules: [] },
      ],
    },
    'u-hr': {
      name: 'Hana Reyes',
      email: 'hr@wah.local',
      access: [{ system: 'payroll', level: 'user', modules: [] }],
    },
    'u-supervisor': {
      name: 'Sam Santos',
      email: 'supervisor@wah.local',
      access: [{ system: 'inventory', level: 'user', modules: [] }],
    },
    'u-employee': {
      name: 'Ella Cruz',
      email: 'employee@wah.local',
      access: [{ system: 'eval', level: 'user', modules: [] }],
    },
  }
}

function readAccess(): Record<string, MockPerson> {
  try {
    const raw = window.localStorage.getItem(ACCESS_KEY)
    if (raw) return JSON.parse(raw) as Record<string, MockPerson>
  } catch {
    /* fall through to the demo data */
  }
  const seeded = seedAccess()
  writeAccess(seeded)
  return seeded
}

function writeAccess(data: Record<string, MockPerson>): void {
  try {
    window.localStorage.setItem(ACCESS_KEY, JSON.stringify(data))
  } catch {
    /* storage unavailable: the change only lasts until the page closes */
  }
}

/** Mock only: called when the super admin approves an account. */
export function saveMockGrants(
  person: { id: string; name: string; email: string },
  grants: SystemGrant[],
): void {
  const data = readAccess()
  data[person.id] = {
    name: person.name,
    email: person.email,
    access: grants.map((grant) => ({ ...grant, modules: [] })),
  }
  writeAccess(data)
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

/** The systems this person can give modules in. */
export async function listAdminSystems(user: User): Promise<SystemCode[]> {
  if (USE_MOCK_AUTH) {
    await wait(150)
    if (user.role === 'superadmin') return SYSTEMS.map((system) => system.code)
    const person = readAccess()[user.id]
    return (person?.access ?? [])
      .filter((item) => item.level === 'admin')
      .map((item) => item.system)
  }

  try {
    const response = await client.get<SystemCode[]>('/access/admin-systems')
    return response.data
  } catch (error) {
    throw toError(error, 'Unable to load your systems.')
  }
}

export async function listMembers(system: SystemCode): Promise<SystemMember[]> {
  if (USE_MOCK_AUTH) {
    await wait(250)
    return Object.entries(readAccess()).flatMap(([id, person]) => {
      const item = person.access.find((entry) => entry.system === system)
      return item
        ? [{ id, name: person.name, email: person.email, ...item }]
        : []
    })
  }

  try {
    const response = await client.get<SystemMember[]>(
      `/access/systems/${system}/members`,
    )
    return response.data
  } catch (error) {
    throw toError(error, 'Unable to load the people in this system.')
  }
}

export async function saveMemberModules(
  system: SystemCode,
  memberId: string,
  modules: string[],
): Promise<SystemMember> {
  if (USE_MOCK_AUTH) {
    await wait(400)
    const data = readAccess()
    const person = data[memberId]
    const item = person?.access.find((entry) => entry.system === system)
    if (!person || !item) throw new Error('This person is no longer in the system.')
    item.modules = modules
    writeAccess(data)
    return { id: memberId, name: person.name, email: person.email, ...item }
  }

  try {
    const response = await client.put<SystemMember>(
      `/access/systems/${system}/members/${encodeURIComponent(memberId)}/modules`,
      { modules },
    )
    return response.data
  } catch (error) {
    throw toError(error, 'Unable to save the modules.')
  }
}
