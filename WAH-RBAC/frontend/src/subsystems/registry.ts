import {
  CalendarCheck,
  ClipboardCheck,
  FileText,
  Boxes,
  Wallet,
} from 'lucide-react'
import type { Subsystem } from '../types/subsystem'

/**
 * Single source of truth for every system shown on the landing page.
 *
 * - To add a system, add one object here. Nothing else needs to change.
 * - To change who can open a system, edit `allowedRoles`.
 * - Each URL comes from an environment variable (see .env.example), so the
 *   same build can point to localhost in development and to the real
 *   deployments in production.
 */
const env = import.meta.env as Record<string, string | undefined>

export const SUBSYSTEMS: Subsystem[] = [
  {
    id: 'evaluation',
    name: 'WAH Evaluation',
    project: 'WAHEvalApp',
    description:
      'Employee performance evaluation with self-assessment, peer and supervisor ratings, and weighted scoring.',
    icon: ClipboardCheck,
    url: env.VITE_URL_EVAL ?? '',
    allowedRoles: ['admin', 'hr', 'supervisor', 'employee'],
  },
  {
    id: 'events',
    name: 'WAH Event Management',
    project: 'WAH-Event-Management-System',
    description:
      'Create events, register participants, and record attendance by scanning QR codes.',
    icon: CalendarCheck,
    url: env.VITE_URL_EVENTS ?? '',
    allowedRoles: ['admin', 'hr', 'supervisor'],
  },
  {
    id: 'payroll',
    name: 'WAH Payroll',
    project: 'WahPayroll',
    description:
      'Payroll processing, deductions, and payslip records for the organization.',
    icon: Wallet,
    url: env.VITE_URL_PAYROLL ?? '',
    allowedRoles: ['admin', 'hr'],
  },
  {
    id: 'inventory',
    name: 'WAH Inventory',
    project: 'wah_inventory',
    description:
      'Track supplies, equipment, and stock movements across departments.',
    icon: Boxes,
    url: env.VITE_URL_INVENTORY ?? '',
    allowedRoles: ['admin', 'supervisor'],
  },
  {
    id: 'masterform',
    name: 'Masterform',
    project: 'masterform-client',
    description:
      'Master data forms and records that the other systems rely on.',
    icon: FileText,
    url: env.VITE_URL_MASTERFORM ?? '',
    allowedRoles: ['admin', 'hr'],
  },
]
