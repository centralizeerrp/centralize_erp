# Centralize ERP

Monorepo for the centralized WAH ERP and RBAC portal.

---

## Repository Structure

| Path | Description |
|---|---|
| `WAH-RBAC/frontend/` | WAH RBAC & system portal web application |
| `ERP/` | Centralized ERP module *(placeholder)* |
| `.github/workflows/pr-checks.yml` | Pull request CI checks |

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
- **Runtime / CI:** Node.js 22 (`npm`)

---

## Local Development

```powershell
cd WAH-RBAC/frontend
copy .env.example .env
npm ci
npm run dev
```

Available scripts in `WAH-RBAC/frontend`:

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run lint` | Run ESLint across the project |
| `npm run build` | Type-check (`tsc -b`) and build for production (`vite build`) |
| `npm run preview` | Preview the production build locally |

---

## Development Rules

`main` is a **protected branch** (enforced for all contributors, including admins):

1. **No direct pushes to `main`.** Always create a feature/fix/docs branch from an up-to-date `main` (e.g., `feat/...`, `fix/...`, `docs/...`) and open a Pull Request.
2. **Pull Request Reviews:** At least **1 approving review** is required before merging. New commits dismiss stale approvals.
3. **Required CI Checks:** The **`WAH-RBAC Frontend (Lint & Build)`** check (`npm ci`, `npm run lint`, `npm run build`) must pass, and your branch must be **up to date with `main`** before merging.
4. **No force pushes or branch deletion** on `main`.
5. **Run checks locally before pushing:**
   ```powershell
   cd WAH-RBAC/frontend
   npm run lint
   npm run build
   ```
6. **Never commit secrets or `.env` files**—use `.env.example` as a template for local configuration.
