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
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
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
