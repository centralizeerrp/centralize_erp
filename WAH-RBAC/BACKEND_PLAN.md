# WAH-RBAC Backend Implementation Plan (Auth, SSO, Token Invalidation & Employee Registration)

> **Status:** Draft for review — **no backend code has been modified yet.**
> **Scope:** Changes will only be made inside `WAH-RBAC/backend/` (and `.env` / `.env.example` / `.gitignore` as approved). `frontend/` will not be modified.

---

## 0. Current Workspace Check & Safety Rules

### What currently exists
- `WAH-RBAC/backend/.env` — **Does not exist yet**
- `WAH-RBAC/backend/.env.example` — **Does not exist yet**
- `WAH-RBAC/.env` / `.env.example` — **Does not exist yet**
- `WAH-RBAC/backend/node_modules` — **Not installed yet** (`npm install` will be needed later)
- Existing backend scaffold in `WAH-RBAC/backend/`:
  - `prisma/schema.prisma` (core ERP / RBAC / Auth / SSO models using MySQL `DATABASE_URL`)
  - `prisma/inventory.prisma` (inventory module models using MySQL `INVENTORY_DATABASE_URL`)
  - `src/main.ts` (currently sets global prefix `api/v1`, port `4000`, CORS for `http://localhost:5173`)
  - `src/auth/` (`auth.module.ts`, `auth.controller.ts`, `auth.service.ts`) — basic starter code exists
  - `src/users/` (`users.module.ts`, `users.controller.ts`, `users.service.ts`)
  - `src/prisma/` (`prisma.module.ts`, `prisma.service.ts`)
  - `src/common/` (`decorators/`, `guards/`, `interfaces/`)

### Database Safety Rules (Read-Only Schema Policy)
Because your Docker MySQL database already contains **existing tables and live/shared team data**:
1. We will **NEVER** run `prisma db push`, `prisma migrate`, `prisma migrate reset`, `DROP`, `ALTER`, or any schema-modifying SQL.
2. We will only use **read-only inspection** (such as `npx prisma db pull --print` or `SHOW TABLES` / `DESCRIBE`) to verify the exact table and column names in your database and make sure `prisma/schema.prisma` matches them cleanly.

---

## 1. Beginner Step-by-Step Guide: Getting Your MySQL Credentials & Setting Up `.env`

You need 5 pieces of information for your MySQL connection:
- **Host** (usually `localhost` or `127.0.0.1` since Docker maps the port to your Windows machine)
- **Port** (usually `3306`, or another port if Docker mapped e.g. `3307:3306`)
- **Database Name** (the schema name inside MySQL, e.g. `wah_erp`)
- **Username** (e.g. `root` or a team user)
- **Password** (the MySQL user's password)

You can get these from **DBeaver** or **Docker** using either option below.

### Option A: Get Credentials from DBeaver (Easiest)
1. Open **DBeaver**.
2. In the left **Database Navigator** panel, find your WAH MySQL connection.
3. **Right-click** the connection -> click **Edit Connection** (or press `F4`).
4. Click the **Main** tab (usually open by default):
   - **Server Host**: copy this value (e.g., `localhost` or `127.0.0.1`).
   - **Port**: copy this value (e.g., `3306`).
   - **Database**: copy this value (this is your Database Name).
   - **Username**: copy this value (e.g., `root`).
   - **Password**: if you remember it, use it. If it is hidden behind dots (`••••••`), check if you saved it in your notes/Docker compose, or use Option B below to read it from the Docker container.

> **Tip:** To verify which database holds the auth tables in DBeaver, expand your connection -> **Databases** -> expand your database -> **Tables**, and look for tables like `erp_users`, `roles`, `user_system_mappings`, `refresh_tokens`, etc.

### Option B: Get Credentials from Docker (PowerShell / Command Prompt)
1. List running containers to find your MySQL container name:
   ```powershell
   docker ps
   ```
   Look at the **NAMES** column (for example, `wah-mysql` or `mysql-db`) and the **PORTS** column (for example, `0.0.0.0:3306->3306/tcp` — the number **before** `->` is the port you connect to from Windows, e.g. `3306` or `3307`).

2. Inspect the container's environment variables to see the username, password, and database name:
   ```powershell
   docker inspect <container_name> --format "{{range .Config.Env}}{{println .}}{{end}}"
   ```
   Look for variables like:
   - `MYSQL_DATABASE=...` -> **Database Name**
   - `MYSQL_USER=...` -> **Username** (if absent, use `root`)
   - `MYSQL_PASSWORD=...` -> **Password** for `MYSQL_USER`
   - `MYSQL_ROOT_PASSWORD=...` -> **Password** for `root`

### Exact `.env` Format
Once you have those 5 values, create `WAH-RBAC/backend/.env` with this format:

```env
# Main ERP / Auth / RBAC MySQL database
DATABASE_URL="mysql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME"

# Inventory MySQL database (if InventoryModule is enabled in AppModule;
# can point to the inventory DB or the same host/credentials with the inventory DB name)
INVENTORY_DATABASE_URL="mysql://USERNAME:PASSWORD@HOST:PORT/INVENTORY_DATABASE_NAME"

# NestJS Server & CORS
PORT=4000
CORS_ORIGINS=http://localhost:5173

# JWT Settings (use long random strings for secrets)
JWT_SECRET="replace_with_a_long_random_access_secret"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="replace_with_a_long_random_refresh_secret"
JWT_REFRESH_EXPIRES_IN="7d"
```

**Examples:**
- With a password:
  `DATABASE_URL="mysql://root:mysecret123@localhost:3306/wah_erp"`
- With an empty password:
  `DATABASE_URL="mysql://root@localhost:3306/wah_erp"`
- **Important if your password has special characters:** URL-encode them so Prisma parses the URL properly:
  - `@` -> `%40`
  - `:` -> `%3A`
  - `/` -> `%2F`
  - `#` -> `%23`
  - `?` -> `%3F`

We will also create a safe template file `WAH-RBAC/backend/.env.example` (with placeholder values, never real passwords) so teammates know what variables are required.

---

## 2. Step-by-Step Implementation Plan

### Step 1: Environment Setup & Dependency Installation
1. You create `WAH-RBAC/backend/.env` using the guide above (or verify it).
2. We add `WAH-RBAC/backend/.env.example` (placeholders only) and ensure `.env` and `node_modules/` are listed in `.gitignore` so secrets are never committed.
3. Run `npm install` inside `WAH-RBAC/backend/` to install NestJS, Prisma, JWT, Passport, bcryptjs, and validation packages.

### Step 2: Read-Only Database Introspection (`prisma db pull --print`)
1. Run `npx prisma db pull --print` inside `WAH-RBAC/backend/` (this **only reads** table metadata and prints it to the terminal — it does **not** alter the database or overwrite files).
2. Compare the live database tables and columns against `backend/prisma/schema.prisma`:
   - Confirm exact table names (`erp_users`, `roles`, `user_roles`, `permissions`, `role_permissions`, `user_permissions`, `erp_systems`, `user_system_mappings`, `refresh_tokens`, `sso_auth_codes`, `erp_audit_logs`, or any different/extra tables in the live DB).
   - Confirm whether `erp_users` uses `password_hash`, `status`, `is_active`, `emp_code`, etc., and whether `refresh_tokens` (or any session/blacklist table) exists in the live DB.
3. If any column names or types differ from `schema.prisma`, update `schema.prisma` (only the Prisma model mappings) to match the live DB accurately, then run `npx prisma generate` (and `npx prisma generate --schema=prisma/inventory.prisma` if needed) so TypeScript types match.

### Step 3: Route Prefix Alignment (`/api/auth/...`)
Right now, `backend/src/main.ts` has:
```ts
app.setGlobalPrefix('api/v1');
```
That makes `@Controller('auth')` resolve to `/api/v1/auth/...`.
However, you asked for:
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `POST /api/auth/register`

And `frontend/src/api/authApi.ts` also expects `{VITE_API_URL}/auth/login` and `{VITE_API_URL}/auth/register` (where `client.ts` mentions `http://localhost:8000/api` as an example base URL, i.e., `/api/auth/...`).

**How we will handle this cleanly:**
- We will examine with you whether to:
  - **Option 1 (Recommended):** Change the global prefix to `api` (or exclude `auth` from `api/v1` and mount Auth at `/api/auth`) so your endpoints live at exact paths `/api/auth/login`, `/api/auth/me`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/register` without breaking any other `/api/v1/...` routes if teammates use `/api/v1`.
  - Using NestJS `app.setGlobalPrefix('api/v1', { exclude: ['api/auth/(.*)'] })` or setting `@Controller('api/auth')` with `exclude` lets `/api/auth/*` work at the exact URL you requested while leaving `/api/v1/users` and `/api/v1/inventory` untouched.

### Step 4: Planned Folders & Files in `WAH-RBAC/backend/`

We will organize the Auth, SSO, Token Invalidation, and Registration code cleanly inside `backend/src/auth/` (and shared guards if helpful):

```text
backend/
├── .env                          # Local DB credentials & JWT secrets (ignored by git)
├── .env.example                  # Safe template for teammates
└── src/
    ├── main.ts                   # Prefix/CORS setup so /api/auth/* is exposed cleanly
    └── auth/
        ├── auth.module.ts        # Registers JwtModule, Passport/Guards, TokenBlacklistService
        ├── auth.controller.ts    # Routes: login, me, refresh, logout, register
        ├── auth.service.ts       # Core business logic & Prisma DB queries
        ├── token-blacklist.service.ts  # Immediate access-token revocation store (in-memory w/ auto-cleanup)
        ├── dto/
        │   ├── login.dto.ts      # Validates email/identifier + password
        │   ├── register.dto.ts   # Validates registration fields mapped to erp_users
        │   ├── refresh.dto.ts    # Validates refreshToken
        │   └── logout.dto.ts     # Optional refreshToken to revoke alongside access token
        ├── guards/
        │   └── jwt-auth.guard.ts # Verifies JWT signature, expiry, blacklist, & active user status
        └── utils/
            └── token-hash.util.ts # SHA-256 hashing helper for refresh tokens & blacklisted tokens
```

*(Note: If `users.controller.ts` or other modules later want `JwtAuthGuard`, having `JwtAuthGuard` exported from `AuthModule` makes it reusable across the whole backend.)*

---

## 3. Endpoint-by-Endpoint Design & Database Table Mapping

*(Table/column names below reflect what is currently in `backend/prisma/schema.prisma`; Step 2's read-only `prisma db pull --print` will confirm 100% alignment with your live Docker DB.)*

### 1) `POST /api/auth/login` — User Login & SSO Role Payload
- **Tables used:**
  - `erp_users` (find by `email` or `username`, verify `deleted_at IS NULL`, `status = 'APPROVED'`, `is_active = true`, compare password against `password_hash` via `bcryptjs` including `$2y$` PHP/Laravel compatibility if legacy hashes exist).
  - `user_roles` + `roles` + `erp_systems` (load assigned roles per subsystem).
  - `user_system_mappings` (load active subsystem mappings where `is_active = true`).
  - `refresh_tokens` (store a SHA-256 hash of the issued refresh token with `erp_user_id`, `device_info`, `ip_address`, `expires_at`).
  - `erp_audit_logs` (write `action: 'auth.login'` record).
- **Request Body (`LoginDto`):**
  - Accepts `email` **or** `identifier` (email or username) + `password` (supports both the frontend's `{ email, password }` and `{ identifier, password }`).
- **Response (`200 OK`):**
  - `accessToken` (short-lived JWT containing `sub`, `jti` unique token ID, `email`, `empCode`, `roles`)
  - `token` (alias of `accessToken` for compatibility with `frontend/src/api/authApi.ts`)
  - `refreshToken` (signed/opaque refresh token stored hashed in `refresh_tokens`)
  - `expiresIn` (e.g., `900` seconds)
  - `user` (id, empCode, firstName, middleName, lastName, fullName, name, email, username, department, position, status, isActive, primary role, `roles[]`, `subsystems[]` / `mappings[]`)

### 2) `GET /api/auth/me` — Verify Active Token & SSO Profile
- **Protected by:** `JwtAuthGuard`
  1. Extracts `Authorization: Bearer <token>`.
  2. Verifies JWT signature & expiration.
  3. Checks `TokenBlacklistService` — if the token's `jti` (or token hash) was logged out, **immediately rejects with `401 Unauthorized`**.
  4. Queries `erp_users` (ensuring user still exists, `deleted_at IS NULL`, `status = 'APPROVED'`, `is_active = true`).
- **Tables used (read-only):**
  - `erp_users`
  - `user_roles` + `roles`
  - `user_system_mappings` + `erp_systems` (returns which subsystems like `inventory`, `payroll`, `ems`, `eval`, `masterform` the user can SSO into, plus their `base_url` / `sso_callback_url` and subsystem role).
- **Response (`200 OK`):**
  - `{ user: { ...profile, roles, subsystems, mappings } }`

### 3) `POST /api/auth/refresh` — Rotate/Issue New Access Token
- **Tables used:**
  - `refresh_tokens`
  - `erp_users`, `user_roles`, `roles`, `user_system_mappings`
  - `erp_audit_logs` (optional `auth.refresh` log)
- **Request Body (`RefreshDto`):**
  - `{ "refreshToken": "..." }`
- **How it works:**
  1. Verifies the refresh token signature (if JWT) and hashes it with SHA-256.
  2. Looks up the hash in `refresh_tokens`.
  3. Rejects (`401 Unauthorized`) if not found, `revoked_at IS NOT NULL`, or `expires_at <= NOW()`.
  4. Checks that the user in `erp_users` is still active and `APPROVED`.
  5. **Token rotation (best practice):** Marks the old `refresh_tokens` row as `revoked_at = NOW()` and inserts a new `refresh_tokens` row, returning a fresh `accessToken` + new `refreshToken`.

### 4) `POST /api/auth/logout` — Token Invalidation & Blacklist
- **Protected by:** `JwtAuthGuard` (requires a valid non-revoked access token).
- **Tables / Stores used:**
  - **Access Token Invalidation:** Adds the current access token's `jti` (and/or SHA-256 hash) into `TokenBlacklistService` with its `exp` timestamp. Any subsequent call to `/api/auth/me` (or any guarded route) with that token is **immediately rejected (`401`)**. Expired entries are automatically pruned from memory so memory usage stays tiny. *(Note: During Step 2 `prisma db pull --print`, if we discover an existing `token_blacklist` or `sessions` table in your live DB, we can use that DB table instead of/alongside memory.)*
  - **Refresh Token Invalidation (`refresh_tokens` table):**
    - If `refreshToken` is passed in the body, revokes that specific row (`revoked_at = NOW()`).
    - Optionally supports `allDevices: true` (or if no `refreshToken` is provided, revokes active refresh tokens for that user/session) so refresh cannot be used to mint new access tokens after logout.
  - **Audit Log (`erp_audit_logs`):** Records `action: 'auth.logout'`.
- **Response (`200 OK`):**
  - `{ "message": "Logged out successfully" }`

### 5) `POST /api/auth/register` — Employee Registration (Backend Ready)
- **Tables used:**
  - `erp_users` (insert new user)
  - `erp_audit_logs` (insert `action: 'auth.register'`)
- **Request Body (`RegisterDto`):**
  - Supports `firstName` & `lastName` (and also accepts `name` and splits it into `firstName`/`lastName` if sent by a simple form), `middleName` (optional), `suffix` (optional), `email` (required, unique), `password` (required, min 6 or 8 chars), `empCode` (optional, unique), `department` (optional), `position` (optional).
- **How it works:**
  1. Checks `erp_users` for existing `email` or `emp_code` (returns `409 Conflict` if duplicate).
  2. Hashes password with `bcryptjs` (`password_hash`).
  3. Inserts into `erp_users` with `status = 'PENDING'` and `is_active = true` (or matching your team's existing convention so an Admin approves the employee before login/SSO is allowed).
  4. Writes `auth.register` entry to `erp_audit_logs`.
- **Response (`201 Created`):**
  - `{ message: "Registration submitted. Pending admin approval.", user: { ...safe fields without passwordHash } }`

---

## 4. How You Will Test Each Endpoint (Once Implemented)

After we implement the code and start the server with `npm run start:dev`, you can test every endpoint using **PowerShell**, **Postman**, **Thunder Client (VS Code)**, or **curl**.

### 1. Test Employee Registration
```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/auth/register" `
  -ContentType "application/json" `
  -Body '{"firstName":"Juan","lastName":"Dela Cruz","email":"juan.test@wah.ph","password":"Password123!","empCode":"EMP-999","department":"IT","position":"Developer"}'
```
- **Expected:** `201 Created` with user details (`status: "PENDING"`). Verify in DBeaver that the row appeared in `erp_users` with a hashed `password_hash` (never plain text).

### 2. Test Login (with an `APPROVED` user)
```powershell
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/auth/login" `
  -ContentType "application/json" `
  -Body '{"email":"approved.user@wah.ph","password":"TheirPassword"}'
$login
```
- **Expected:** `200 OK` returning `accessToken`, `refreshToken`, and `user` (with `roles` and `subsystems`/`mappings`).
- Also test with a `PENDING` user -> **Expected:** `401 Unauthorized` ("pending approval").
- Also test with wrong password -> **Expected:** `401 Unauthorized` ("Invalid credentials").

### 3. Test SSO / Current User (`GET /api/auth/me`)
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:4000/api/auth/me" `
  -Headers @{ Authorization = "Bearer $($login.accessToken)" }
```
- **Expected:** `200 OK` with the authenticated user profile and active subsystem access.

### 4. Test Token Refresh (`POST /api/auth/refresh`)
```powershell
$refreshed = Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/auth/refresh" `
  -ContentType "application/json" `
  -Body (@{ refreshToken = $login.refreshToken } | ConvertTo-Json)
$refreshed
```
- **Expected:** `200 OK` with a **new** `accessToken` and `refreshToken`. Re-using the old `refreshToken` again should return `401 Unauthorized`.

### 5. Test Logout & Immediate Token Rejection (`POST /api/auth/logout`)
```powershell
# 1. Logout using the active access token + refresh token
Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/auth/logout" `
  -Headers @{ Authorization = "Bearer $($refreshed.accessToken)" } `
  -ContentType "application/json" `
  -Body (@{ refreshToken = $refreshed.refreshToken } | ConvertTo-Json)

# 2. Try using the SAME access token on /api/auth/me immediately after logout
Invoke-RestMethod -Method Get -Uri "http://localhost:4000/api/auth/me" `
  -Headers @{ Authorization = "Bearer $($refreshed.accessToken)" }
```
- **Expected:** Logout returns `200 OK`. Step 2 immediately fails with **`401 Unauthorized`** because the access token is blacklisted, and trying `/api/auth/refresh` with the logged-out refresh token also fails with **`401 Unauthorized`** because `revoked_at` is set in `refresh_tokens`.

---

## 5. Questions / Confirmations Before Coding
Before we move to Step 1 & Step 2, please confirm:
1. Are you ready to create `WAH-RBAC/backend/.env` with your Docker MySQL credentials using Section 1?
2. Should `POST /api/auth/register` always set new users to `PENDING` (requiring Admin approval before login), which matches the existing `erp_users.status` default?
3. For route paths: keeping existing routes (like `/api/v1/users`, `/api/v1/inventory`) intact while exposing your Auth endpoints at `/api/auth/*` (`/api/auth/login`, `/api/auth/me`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/register`) — does that match what your team expects?
