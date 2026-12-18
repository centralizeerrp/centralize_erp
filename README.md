# Centralize ERP

Monorepo for the centralized WAH ERP and RBAC platform.

---

## Repository Structure

```text
centralized_erp/
├── .github/
│   └── workflows/
│       └── pr-checks.yml            # CI checks on pull requests to main
├── WAH-RBAC/                        # Central Auth, RBAC & System Portal
│   ├── frontend/                    # React 19 + TypeScript + Vite 7
│   └── backend/                     # (Planned)
├── ERP/                             # Domain systems (consistent frontend/ + backend/ + database/ layout)
│   └── masterform/
│       ├── frontend/                # Angular 18 + TypeScript + Tailwind 3.4
│       └── database/                # masterform_structure.sql (90 tables)
├── .gitignore                       # Root ignore rules (node_modules, dist, .angular, .env)
└── README.md
```

---

## Tech Stack

### `WAH-RBAC/frontend`
- **Framework:** React 19 (`react`, `react-dom`)
- **Language:** TypeScript (`~6.0`)
- **Build Tool:** Vite 7 (`@vitejs/plugin-react`)
- **Routing:** React Router v7 (`react-router-dom`)
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Linting:** ESLint 10 (`typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

### `ERP/masterform/frontend`
- **Framework:** Angular 18 (`@angular/core`, `@angular/ssr`, Express)
- **Language:** TypeScript (`~5.4`)
- **Styling:** Tailwind CSS 3.4, Flowbite 2.3, FontAwesome
- **State / Async / Realtime:** RxJS 7.8, `laravel-echo`, `pusher-js`
- **UI Utilities:** `@ng-select/ng-select`, `ngx-toastr`, `ngx-cookie-service`

### `ERP/masterform/database`
- **Engine:** MySQL 8.0 (`utf8mb4` / `utf8mb4_unicode_ci`, InnoDB)

---

## Local Development

### WAH-RBAC Frontend
```powershell
cd WAH-RBAC/frontend
copy .env.example .env
npm ci
npm run dev
```

### Masterform Frontend
```powershell
cd ERP/masterform/frontend
npm ci
npm start
```

---

## Development & Monorepo Hygiene Rules

`main` is a **protected branch** (enforced for all contributors, including admins):

1. **No direct pushes to `main`.** Always branch from an up-to-date `main` using scoped names (`feat/<module>-...`, `fix/<module>-...`, `docs/...`) and open a Pull Request.
2. **Required CI Checks:** All checks in [pr-checks.yml](.github/workflows/pr-checks.yml) must pass and the branch must be **up to date with `main`** before merging.
3. **Merge Strategy:** **Squash and merge** only (merged branches are deleted automatically). No force pushes or deletions on `main`.
4. **Same Shape Per Module:** Every system under `ERP/` follows `frontend/`, `backend/`, and `database/`—no nested `.git` directories or committed build artifacts (`dist/`, `node_modules/`, `.angular/`).
5. **Never Commit Secrets:** Keep `.env` files untracked and provide `.env.example` templates instead.
6. **Run Checks Locally Before Pushing:**
   - `WAH-RBAC/frontend`: `npm run lint` and `npm run build`
   - `ERP/masterform/frontend`: `npm run build`
