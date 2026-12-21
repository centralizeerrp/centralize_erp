/**
 * The WAH subsystems and their modules, as listed in
 * subsystems_and_modules.csv. WAH-RBAC itself is the portal, so it is not
 * listed here. The codes come from ERP_INTEGRATION_PLAN.md. Module ids are
 * made from the module names; change them if the backend uses other keys.
 */
export type SystemCode = 'inventory' | 'masterform' | 'payroll' | 'ems' | 'eval'

export interface SystemModule {
  id: string
  name: string
}

export interface SystemInfo {
  code: SystemCode
  name: string
  modules: SystemModule[]
}

export const SYSTEMS: SystemInfo[] = [
  {
    code: 'inventory',
    name: 'WahInventory',
    modules: [
      { id: 'dashboard', name: "Dashboard (KPIs & Low Stock Alerts)" },
      { id: 'items-catalog', name: "Items Catalog (CRUD / Restock / Barcode)" },
      { id: 'asset-management', name: "Asset Management (Assign / Borrow / Transfer / Return / Dispose / MR)" },
      { id: 'mobile-scanner-sessions', name: "Mobile Scanner Sessions" },
      { id: 'item-requests-approval-queue', name: "Item Requests & Approval Queue" },
      { id: 'my-assigned-borrowed-items', name: "My Assigned & Borrowed Items" },
      { id: 'documents', name: "Documents (Disposal / Donation / Return)" },
      { id: 'stock-reports-csv-export', name: "Stock Reports & CSV Export" },
    ],
  },
  {
    code: 'masterform',
    name: 'Masterform',
    modules: [
      { id: 'facility-profile-facility-list', name: "Facility Profile & Facility List" },
      { id: 'municipality-list', name: "Municipality List (Mayors & Health Officers)" },
      { id: 'facility-staff-admin-roles', name: "Facility Staff & Admin Roles" },
      { id: 'philhealth-accreditations-credentials', name: "PhilHealth Accreditations & Credentials" },
      { id: 'moa-movements-gallery', name: "MOA / Movements / Gallery" },
      { id: 'finance-billings-payments', name: "Finance / Billings / Payments" },
      { id: 'trainings-modules', name: "Trainings & Modules" },
      { id: 'technical-infrastructure-equipment', name: "Technical Infrastructure & Equipment" },
      { id: 'facility-logs-wahtermelon-service-desk-tickets', name: "Facility Logs & Wahtermelon Service Desk Tickets" },
      { id: 'self-updater-facility-reports', name: "Self-Updater & Facility Reports" },
      { id: 'admin-employee-list-settings', name: "Admin Employee List & Settings" },
    ],
  },
  {
    code: 'payroll',
    name: 'WahPayroll',
    modules: [
      { id: 'hr-dashboard-analytics', name: "HR Dashboard & Analytics" },
      { id: 'employee-records', name: "Employee Records (HRIS)" },
      { id: 'attendance-tracking', name: "Attendance Tracking" },
      { id: 'leave-offset-requests', name: "Leave & Offset Requests" },
      { id: 'payroll-processing', name: "Payroll Processing" },
      { id: 'resignations-clearance', name: "Resignations & Clearance" },
      { id: 'file-management', name: "File Management" },
    ],
  },
  {
    code: 'ems',
    name: 'WaHems',
    modules: [
      { id: 'training-event-management', name: "Training & Event Management" },
      { id: 'clusters-health-facilities', name: "Clusters & Health Facilities (PSGC)" },
      { id: 'external-participant-registration', name: "External Participant Registration" },
      { id: 'event-attendance', name: "Event Attendance (QR)" },
      { id: 'pre-post-exams', name: "Pre/Post Exams" },
      { id: 'surveys-facilitator-evaluations', name: "Surveys & Facilitator Evaluations" },
      { id: 'google-calendar-activities-pdf-excel-exports', name: "Google Calendar Activities & PDF/Excel Exports" },
    ],
  },
  {
    code: 'eval',
    name: 'WahEval',
    modules: [
      { id: 'employee-self-assessment', name: "Employee Self-Assessment" },
      { id: 'supervisor-evaluations', name: "Supervisor Evaluations" },
      { id: 'evaluation-history-pdf-reports', name: "Evaluation History & PDF Reports" },
      { id: 'admin-account-file-management', name: "Admin Account & File Management" },
    ],
  },
]

export function systemInfo(code: SystemCode): SystemInfo {
  const found = SYSTEMS.find((system) => system.code === code)
  if (!found) throw new Error(`Unknown system: ${code}`)
  return found
}

/** "Items Catalog (CRUD / Restock)" becomes a title and a detail line. */
export function splitModuleName(name: string): { title: string; detail: string } {
  const open = name.indexOf(' (')
  if (open > 0 && name.endsWith(')')) {
    return { title: name.slice(0, open), detail: name.slice(open + 2, -1) }
  }
  return { title: name, detail: '' }
}
