import type { Role } from '../types/auth'

/**
 * DEMO ACCOUNTS ONLY. These exist so the landing page can be tried before
 * the real backend is connected. Delete this file (and the mock branch in
 * authApi.ts) before going to production.
 */
export interface DemoAccount {
  id: string
  name: string
  email: string
  password: string
  role: Role
  /** Set for approved accounts that still use their temporary password. */
  mustChangePassword?: boolean
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'u-superadmin',
    name: 'Sofia Mendoza',
    email: 'superadmin@wah.local',
    password: 'superadmin123',
    role: 'superadmin',
  },
  {
    id: 'u-admin',
    name: 'Alex Admin',
    email: 'admin@wah.local',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'u-hr',
    name: 'Hana Reyes',
    email: 'hr@wah.local',
    password: 'hr12345',
    role: 'hr',
  },
  {
    id: 'u-supervisor',
    name: 'Sam Santos',
    email: 'supervisor@wah.local',
    password: 'super123',
    role: 'supervisor',
  },
  {
    id: 'u-employee',
    name: 'Ella Cruz',
    email: 'employee@wah.local',
    password: 'employee123',
    role: 'employee',
  },
]

const REGISTERED_KEY = 'wah.mock.registered'

/**
 * Accounts approved on the Approvals page while the backend is mocked.
 * They live in localStorage so a refresh does not lose them. This is for
 * trying the flow only: never store real passwords in the browser.
 */
export function readRegisteredAccounts(): DemoAccount[] {
  try {
    const raw = window.localStorage.getItem(REGISTERED_KEY)
    return raw ? (JSON.parse(raw) as DemoAccount[]) : []
  } catch {
    return []
  }
}

export function saveRegisteredAccount(account: DemoAccount): void {
  try {
    const next = [...readRegisteredAccounts(), account]
    window.localStorage.setItem(REGISTERED_KEY, JSON.stringify(next))
  } catch {
    /* storage unavailable: the account only lasts until the page closes */
  }
}

const OVERRIDES_KEY = 'wah.mock.overrides'

interface AccountOverride {
  password?: string
  mustChangePassword?: boolean
}

function readOverrides(): Record<string, AccountOverride> {
  try {
    const raw = window.localStorage.getItem(OVERRIDES_KEY)
    return raw ? (JSON.parse(raw) as Record<string, AccountOverride>) : {}
  } catch {
    return {}
  }
}

/** Remembers a changed password (and clears the "must change" flag). */
export function saveAccountOverride(
  email: string,
  patch: AccountOverride,
): void {
  try {
    const overrides = readOverrides()
    overrides[email] = { ...overrides[email], ...patch }
    window.localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides))
  } catch {
    /* storage unavailable: the change only lasts until the page closes */
  }
}

export function allMockAccounts(): DemoAccount[] {
  const overrides = readOverrides()
  return [...DEMO_ACCOUNTS, ...readRegisteredAccounts()].map((account) => ({
    ...account,
    ...overrides[account.email],
  }))
}
