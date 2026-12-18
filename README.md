# Centralize ERP

Monorepo for the centralized WAH ERP & RBAC platform (**NestJS + Prisma** backend in `WAH-RBAC/backend/`, **Vite 7 + React 19 + TypeScript** frontends), alongside archived legacy systems in `ERP-OLD/` for migration reference.

---

## Repository Structure

```text
centralized_erp/
├── .github/
│   └── workflows/
│       └── pr-checks.yml            # CI checks for WAH-RBAC, ERP/backend, and ERP frontends
├── WAH-RBAC/
│   ├── backend/                     # Unified NestJS 11 + Prisma 6 API (Auth, RBAC & ERP modules)
│   └── frontend/                    # Central RBAC & System Portal (Vite 7 + React 19 + TS)
├── ERP/                             # New Centralized ERP Frontends (Vite 7 + React 19 + TS)
│   ├── masterform/                  # Masterform frontend (Vite 7 + React 19 + TS)
│   ├── payroll/                     # Payroll frontend (Vite 7 + React 19 + TS)
│   ├── inventory/                   # Inventory frontend (Vite 7 + React 19 + TS)
│   ├── ems/                         # Event Management frontend (Vite 7 + React 19 + TS)
│   └── eval/                        # Employee Evaluation frontend (Vite 7 + React 19 + TS)
├── ERP-OLD/                         # Legacy systems (read-only reference during migration)
│   ├── masterform/                  # Legacy Angular 18 client + masterform_structure.sql
│   ├── WahPayroll/                  # Legacy Express + React Payroll
│   ├── wah_inv/                     # Legacy Laravel 11 Inventory
│   ├── wahemsReact/                 # Legacy Laravel 12 + Inertia EMS
│   └── WAHEvalApp/                  # Legacy React + Firestore Eval
├── .gitignore
└── README.md
```

---

## Tech Stack

- **Centralized Backend (`WAH-RBAC/backend`):** NestJS 11, Prisma 6, MySQL 8, Passport JWT, `class-validator`
- **Frontends (`WAH-RBAC/frontend`, `ERP/*`):** Vite 7, React 19, TypeScript, ESLint 10
- **Database:** MySQL 8.0 (`utf8mb4` / `utf8mb4_unicode_ci`, InnoDB)

---

## Local Development

### Centralized Backend (`WAH-RBAC/backend`)
```powershell
cd WAH-RBAC/backend
npm ci
npx prisma generate
npm run start:dev
```

### Any Frontend (`WAH-RBAC/frontend` or `ERP/<module>`)
```powershell
cd ERP/masterform   # or payroll, inventory, ems, eval, ../../WAH-RBAC/frontend
npm ci
npm run dev
```

---

## Development & Monorepo Hygiene Rules

`main` is a **protected branch** (enforced for all contributors, including admins):

1. **No direct pushes to `main`.** Always branch from an up-to-date `main` using scoped names (`feat/<module>-...`, `fix/<module>-...`, `docs/...`) and open a Pull Request.
2. **`ERP-OLD/` is frozen reference code.** Do not build new features in `ERP-OLD/`; migrate them into `WAH-RBAC/backend` and `ERP/<module>`.
3. **Required CI Checks:** All checks in [pr-checks.yml](.github/workflows/pr-checks.yml) must pass and the branch must be **up to date with `main`** before merging.
4. **Merge Strategy:** **Squash and merge** only (merged branches are deleted automatically). No force pushes or deletions on `main`.
5. **Never Commit Secrets or Build Artifacts:** Keep `.env`, `node_modules/`, `dist/`, `.angular/`, and `vendor/` untracked.
6. **Run Checks Locally Before Pushing:**
   - Frontends: `npm run lint` and `npm run build`
   - Backend: `npx prisma generate` and `npm run build`
